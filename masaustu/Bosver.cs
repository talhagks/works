// Boşver'in Windows uygulaması: siteyi kendi penceresinde açar. Site güncellenince uygulama da güncellenir.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Program
{
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int n);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);

    [STAThread]
    static void Main()
    {
        using (var tek = new Mutex(true, "Bosver-tek-pencere", out bool ilk))
        {
            if (!ilk)
            {
                // Zaten açıksa ikinci pencere açma, olanı öne getir
                var ben = Process.GetCurrentProcess();
                var o = Process.GetProcessesByName(ben.ProcessName).FirstOrDefault(p => p.Id != ben.Id && p.MainWindowHandle != IntPtr.Zero);
                if (o != null) { if (IsIconic(o.MainWindowHandle)) ShowWindow(o.MainWindowHandle, 9); SetForegroundWindow(o.MainWindowHandle); }
                return;
            }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new Pencere());
        }
    }
}

class Pencere : Form
{
    new const string Site = "https://talhagks.github.io/works/";
    static readonly string Klasor = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Bosver");
    static readonly string Yer = Path.Combine(Klasor, "pencere.txt");
    readonly WebView2 web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(5, 7, 13) };
    FormWindowState once;
    bool tam;

    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int a, ref int v, int n);

    public Pencere()
    {
        Text = "Boşver";
        BackColor = Color.FromArgb(5, 7, 13);
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        MinimumSize = new Size(480, 400);
        StartPosition = FormStartPosition.CenterScreen;
        var ekran = Screen.PrimaryScreen.WorkingArea;
        Size = new Size(Math.Min(1400, ekran.Width * 9 / 10), Math.Min(880, ekran.Height * 9 / 10));
        YeriYukle();
        Controls.Add(web);
        Load += async (s, e) => await Basla();
        FormClosing += (s, e) => YeriYaz();
    }

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        int koyu = 1;
        try { DwmSetWindowAttribute(Handle, 20, ref koyu, 4); } catch { }
    }

    async Task Basla()
    {
        try
        {
            var ayar = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required", "tr");
            var ortam = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Klasor, "veri"), ayar);
            await web.EnsureCoreWebView2Async(ortam);
        }
        catch (WebView2RuntimeNotFoundException)
        {
            if (MessageBox.Show("Uygulama için Microsoft Edge WebView2 gerekiyor. İndirme sayfası açılsın mı?", "Boşver", MessageBoxButtons.YesNo) == DialogResult.Yes)
                Disarida("https://developer.microsoft.com/microsoft-edge/webview2/consumer/");
            Close();
            return;
        }
        catch (Exception h)
        {
            MessageBox.Show("Uygulama açılamadı: " + h.Message, "Boşver");
            Close();
            return;
        }
        var c = web.CoreWebView2;
        c.Settings.AreDefaultContextMenusEnabled = false;
        c.Settings.AreDevToolsEnabled = false;
        c.Settings.IsStatusBarEnabled = false;
        await c.AddScriptToExecuteOnDocumentCreatedAsync("window.bosverApp=1");
        c.DocumentTitleChanged += (s, e) => Text = string.IsNullOrEmpty(c.DocumentTitle) ? "Boşver" : c.DocumentTitle;
        c.ContainsFullScreenElementChanged += (s, e) => TamEkran(c.ContainsFullScreenElement);
        // Site dışındaki bağlantılar normal tarayıcıda açılır
        c.NewWindowRequested += (s, e) => { e.Handled = true; Disarida(e.Uri); };
        c.NavigationStarting += (s, e) =>
        {
            if (e.Uri.StartsWith(Site, StringComparison.OrdinalIgnoreCase) || e.Uri.StartsWith("data:") || e.Uri == "about:blank") return;
            e.Cancel = true;
            Disarida(e.Uri);
        };
        c.NavigationCompleted += (s, e) =>
        {
            if (!e.IsSuccess && e.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled && e.WebErrorStatus != CoreWebView2WebErrorStatus.ConnectionAborted)
                c.NavigateToString("<html lang=tr><body style='margin:0;height:100vh;display:grid;place-items:center;background:#05070d;color:#f6f7fb;font:20px Segoe UI;text-align:center'><div><p>Siteye bağlanılamadı. İnternetini kontrol et.</p><a style='display:inline-block;background:#ff5a3c;color:#1a0602;font-weight:700;padding:12px 28px;border-radius:99px;text-decoration:none' href='" + Site + "'>Yeniden dene</a></div></body></html>");
        };
        c.Navigate(Site);
        web.Focus();
    }

    static void Disarida(string adres)
    {
        if (Uri.TryCreate(adres, UriKind.Absolute, out var u) && (u.Scheme == "https" || u.Scheme == "http"))
            try { Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true }); } catch { }
    }

    void TamEkran(bool ac)
    {
        if (ac == tam) return;
        tam = ac;
        if (ac)
        {
            once = WindowState;
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            WindowState = FormWindowState.Maximized;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            WindowState = once;
        }
    }

    void YeriYukle()
    {
        try
        {
            var p = File.ReadAllText(Yer).Split(' ').Select(int.Parse).ToArray();
            var r = new Rectangle(p[0], p[1], p[2], p[3]);
            if (!Screen.AllScreens.Any(x => x.WorkingArea.IntersectsWith(Rectangle.Inflate(r, -80, -80)))) return;
            StartPosition = FormStartPosition.Manual;
            Bounds = r;
            if (p[4] == 1) WindowState = FormWindowState.Maximized;
        }
        catch { }
    }

    void YeriYaz()
    {
        try
        {
            var r = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            var buyuk = (tam ? once : WindowState) == FormWindowState.Maximized;
            Directory.CreateDirectory(Klasor);
            File.WriteAllText(Yer, string.Join(" ", r.X, r.Y, r.Width, r.Height, buyuk ? 1 : 0));
        }
        catch { }
    }
}
