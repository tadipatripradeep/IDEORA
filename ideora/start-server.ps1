param(
  [int]$Port = 4173
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

$ServerCode = @"
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Threading;

public static class IdeoraServer {
    private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase) {
        { ".html", "text/html; charset=utf-8" },
        { ".css",  "text/css; charset=utf-8" },
        { ".js",   "application/javascript; charset=utf-8" },
        { ".json", "application/json; charset=utf-8" },
        { ".svg",  "image/svg+xml" },
        { ".png",  "image/png" },
        { ".jpg",  "image/jpeg" },
        { ".apk",  "application/vnd.android.package-archive" },
        { ".zip",  "application/zip" }
    };

    public static void Run(string rootPath, int port) {
        string root = Path.GetFullPath(rootPath);
        if (!root.EndsWith(Path.DirectorySeparatorChar.ToString())) {
            root += Path.DirectorySeparatorChar;
        }

        HttpListener listener = new HttpListener();
        listener.Prefixes.Add("http://127.0.0.1:" + port + "/");
        listener.Start();
        Console.WriteLine("IDEORA fast server running at http://127.0.0.1:" + port + "/");

        while (listener.IsListening) {
            HttpListenerContext ctx = listener.GetContext();
            ThreadPool.QueueUserWorkItem(_ => Handle(ctx, root));
        }
    }

    private static void Handle(HttpListenerContext ctx, string root) {
        try {
            string rel = (ctx.Request.Url.AbsolutePath ?? "/").TrimStart('/');
            if (string.IsNullOrEmpty(rel)) rel = "index.html";

            if (rel.Equals("favicon.ico", StringComparison.OrdinalIgnoreCase)) {
                ctx.Response.StatusCode = 204;
                ctx.Response.Close();
                return;
            }

            string fullPath = Path.GetFullPath(Path.Combine(root, rel.Replace('/', Path.DirectorySeparatorChar)));
            if (!fullPath.StartsWith(root, StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath)) {
                ctx.Response.StatusCode = 404;
                ctx.Response.Close();
                return;
            }

            string ext = Path.GetExtension(fullPath);
            string mime;
            ctx.Response.ContentType = MimeTypes.TryGetValue(ext, out mime) ? mime : "application/octet-stream";

            if (ext.Equals(".css", StringComparison.OrdinalIgnoreCase) ||
                ext.Equals(".js", StringComparison.OrdinalIgnoreCase) ||
                ext.Equals(".svg", StringComparison.OrdinalIgnoreCase)) {
                ctx.Response.Headers["Cache-Control"] = "public, max-age=300";
            } else if (ext.Equals(".html", StringComparison.OrdinalIgnoreCase)) {
                ctx.Response.Headers["Cache-Control"] = "no-cache";
            }

            FileInfo fi = new FileInfo(fullPath);
            ctx.Response.ContentLength64 = fi.Length;

            if (!ctx.Request.HttpMethod.Equals("HEAD", StringComparison.OrdinalIgnoreCase)) {
                using (FileStream fs = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read, 65536)) {
                    fs.CopyTo(ctx.Response.OutputStream, 65536);
                }
            }
            ctx.Response.OutputStream.Close();
        } catch {
            try { ctx.Response.Abort(); } catch {}
        }
    }
}
"@

Add-Type -TypeDefinition $ServerCode -Language CSharp
[IdeoraServer]::Run($Root, $Port)
