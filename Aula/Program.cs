using Aula;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorComponents().AddInteractiveServerComponents();
var app = builder.Build();
app.UseStaticFiles();
app.UseAntiforgery();
app.MapRazorComponents<App>().AddInteractiveServerRenderMode();

// Abre la página una vez que Kestrel escucha, sin depender de Browser Refresh.
if (OperatingSystem.IsWindows() && Environment.GetEnvironmentVariable("AULA_ABRIR") == "1")
{
    app.Lifetime.ApplicationStarted.Register(() =>
    {
        const string pagina = "http://localhost:5178";
        if (!app.Urls.Contains(pagina)) return;
        try
        {
            System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(pagina)
            {
                UseShellExecute = true
            });
        }
        catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or InvalidOperationException)
        {
            app.Logger.LogWarning("Abre {Pagina} manualmente en tu navegador.", pagina);
        }
    });
}
app.Run();
