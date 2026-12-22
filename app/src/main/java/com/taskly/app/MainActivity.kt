package com.taskly.app

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import org.json.JSONObject

private const val MYLO_URL = "https://taskly-preview.onrender.com"
private const val MYLO_HOST = "taskly-preview.onrender.com"

class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
        webView = WebView(this).apply {
            setBackgroundColor(Color.BLACK)
            overScrollMode = WebView.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.loadsImagesAutomatically = true
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.setSupportZoom(false)
            settings.builtInZoomControls = false
            settings.displayZoomControls = false
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
            webChromeClient = WebChromeClient()
            webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView, url: String) {
                    super.onPageFinished(view, url)
                    if (runCatching { Uri.parse(url).host == MYLO_HOST }.getOrDefault(false)) {
                        view.evaluateJavascript(NATIVE_APP_POLISH, null)
                    }
                }

                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    val uri = request.url
                    if (uri.scheme == "https" && (uri.host == MYLO_HOST || uri.host == "frtzetxvfqyydmtmmxzs.supabase.co")) return false
                    if (uri.scheme == "https" || uri.scheme == "mailto" || uri.scheme == "tel") {
                        return try {
                            startActivity(Intent(Intent.ACTION_VIEW, uri))
                            true
                        } catch (_: Exception) {
                            Toast.makeText(this@MainActivity, "Não foi possível abrir este link.", Toast.LENGTH_SHORT).show()
                            true
                        }
                    }
                    return true
                }
            }
            addJavascriptInterface(MyloAndroidBridge(), "MyloAndroid")
        }
        setContentView(webView)
        if (savedInstanceState == null) webView.loadUrl(MYLO_URL) else webView.restoreState(savedInstanceState)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        })
    }

    override fun onSaveInstanceState(outState: Bundle) {
        webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    private inner class MyloAndroidBridge {
        private fun allowed(): Boolean = runCatching {
            Uri.parse(webView.url ?: "").host == MYLO_HOST
        }.getOrDefault(false)

        @JavascriptInterface
        fun openWhatsApp(phone: String, message: String): String {
            if (!allowed()) return error("Origem não autorizada.")
            return runCatching {
                startActivity(AndroidAssistantBridge.openWhatsAppChatIntent(phone, message.take(4000)))
                JSONObject().put("ok", true).toString()
            }.getOrElse { error(it.message ?: "Não foi possível abrir o WhatsApp.") }
        }

        @JavascriptInterface
        fun openDialer(phone: String): String {
            if (!allowed()) return error("Origem não autorizada.")
            return runCatching {
                startActivity(AndroidAssistantBridge.dialIntent(phone))
                JSONObject().put("ok", true).toString()
            }.getOrElse { error(it.message ?: "Não foi possível abrir o discador.") }
        }

        @JavascriptInterface
        fun composeEmail(to: String, subject: String, body: String): String {
            if (!allowed()) return error("Origem não autorizada.")
            return runCatching {
                startActivity(AndroidAssistantBridge.composeEmailIntent(to, subject, body))
                JSONObject().put("ok", true).toString()
            }.getOrElse { error(it.message ?: "Não foi possível abrir o aplicativo de e-mail.") }
        }

        @JavascriptInterface
        fun pickContact() {
            if (!allowed()) return
            runOnUiThread {
                runCatching {
                    this@MainActivity.startActivityForResult(AndroidAssistantBridge.contactPickerIntent(), CONTACT_PICK_REQUEST)
                }.onFailure {
                    Toast.makeText(this@MainActivity, "Não foi possível abrir os contatos.", Toast.LENGTH_SHORT).show()
                }
            }
        }

        private fun error(message: String): String =
            JSONObject().put("ok", false).put("error", message).toString()
    }

    @Suppress("DEPRECATION")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == CONTACT_PICK_REQUEST && resultCode == RESULT_OK) {
            val uri = data?.data ?: return
            val projection = arrayOf(
                android.provider.ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER
            )
            contentResolver.query(uri, projection, null, null, null)?.use { cursor ->
                if (cursor.moveToFirst()) {
                    val payload = JSONObject()
                        .put("name", cursor.getString(0).orEmpty())
                        .put("phone", cursor.getString(1).orEmpty())
                    val encoded = JSONObject.quote(payload.toString())
                    webView.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('mylo:contact-picked',{detail:JSON.parse($encoded)}))",
                        null
                    )
                }
            }
        }
    }

    companion object {
        private const val CONTACT_PICK_REQUEST = 701

        private val NATIVE_APP_POLISH = """
            (function () {
              document.documentElement.classList.add('mylo-native-app');
              if (!document.getElementById('mylo-native-app-polish')) {
                const style = document.createElement('style');
                style.id = 'mylo-native-app-polish';
                style.textContent = `
                  html.mylo-native-app.mylo-home-active,
                  html.mylo-native-app.mylo-home-active body {
                    width:100%!important;height:100%!important;min-height:0!important;
                    overflow:hidden!important;overscroll-behavior:none!important;
                    background:#050505!important;touch-action:pan-x pan-y;
                  }
                  html.mylo-native-app.mylo-home-active body { position:fixed!important;inset:0!important; }
                  html.mylo-native-app #home.mylo-app-screen.active {
                    display:block!important;width:100%!important;height:100dvh!important;
                    min-height:0!important;max-height:100dvh!important;overflow:hidden!important;
                  }
                  html.mylo-native-app #home .mylo-app {
                    display:block!important;width:100%!important;height:100dvh!important;
                    min-height:0!important;overflow:hidden!important;
                  }
                  html.mylo-native-app #home .mylo-sidebar {display:none!important}
                  html.mylo-native-app #home .mylo-main {
                    display:flex!important;flex-direction:column!important;grid-column:1!important;
                    width:100%!important;height:100dvh!important;min-height:0!important;
                    max-height:100dvh!important;margin:0!important;
                    padding:calc(env(safe-area-inset-top) + 9px) 16px calc(env(safe-area-inset-bottom) + 8px)!important;
                    overflow:hidden!important;
                  }
                  html.mylo-native-app #home .mylo-chat-view,
                  html.mylo-native-app #home .mylo-chat-view.active {
                    display:flex!important;flex:1 1 auto!important;flex-direction:column!important;
                    width:100%!important;height:100%!important;min-height:0!important;
                    max-height:100%!important;margin:0 auto!important;padding:0!important;
                    overflow:hidden!important;gap:0!important;
                  }
                  html.mylo-native-app #home .mylo-chat-heading {
                    display:flex!important;flex:0 0 43px!important;min-height:43px!important;
                    height:43px!important;padding:0!important;margin:0!important;border:0!important;
                    justify-content:flex-end!important;align-items:center!important;
                  }
                  html.mylo-native-app #home .mylo-chat-heading>.mylo-mascot,
                  html.mylo-native-app #home .mylo-chat-heading>div:nth-child(2) {display:none!important}
                  html.mylo-native-app #home .mylo-chat-heading .mylo-chat-actions {margin-left:auto!important}
                  html.mylo-native-app #home .mylo-chat-scroll {
                    display:flex!important;flex:1 1 auto!important;flex-direction:column!important;
                    min-height:0!important;width:100%!important;padding:8px 0 12px!important;
                    overflow-x:hidden!important;overflow-y:auto!important;
                    overscroll-behavior:contain!important;touch-action:pan-y!important;
                    scrollbar-width:none!important;
                  }
                  html.mylo-native-app #home .mylo-chat-scroll::-webkit-scrollbar {display:none!important}
                  html.mylo-native-app #home .mylo-chat-welcome {
                    display:flex!important;flex:1 0 auto!important;flex-direction:column!important;
                    align-items:center!important;justify-content:center!important;
                    width:100%!important;max-width:100%!important;min-height:100%!important;
                    margin:0!important;padding:12px 0 18px!important;text-align:center!important;
                    gap:0!important;
                  }
                  html.mylo-native-app #home .mylo-chat-welcome .mylo-mascot {
                    position:relative!important;isolation:isolate!important;display:grid!important;
                    place-items:center!important;flex:0 0 auto!important;
                    width:clamp(154px,42vw,218px)!important;height:clamp(154px,42vw,218px)!important;
                    margin:0 auto 20px!important;border:1px solid #d9b7ff55!important;
                    border-radius:50%!important;
                    background:radial-gradient(circle at 34% 25%,#f2ddff 0%,#c58bea 34%,#7543a4 72%,#39204f 100%)!important;
                    box-shadow:0 0 0 7px #c58bea0b,0 0 42px #b879f044,0 18px 60px #0009,
                      inset 0 3px 12px #ffffff8c,inset 0 -14px 30px #32134355!important;
                    overflow:visible!important;animation:myloNativeOrbFloat 5.4s ease-in-out infinite!important;
                  }
                  html.mylo-native-app #home .mylo-chat-welcome .mylo-mascot:before {
                    content:""!important;display:block!important;position:absolute!important;inset:-10px!important;
                    border:1px solid #d9b7ff20!important;border-radius:50%!important;
                    background:radial-gradient(circle,transparent 66%,#d7b4ff08 68%,transparent 72%)!important;
                    pointer-events:none!important;
                  }
                  html.mylo-native-app #home .mylo-chat-welcome .mylo-mascot:after {display:none!important}
                  html.mylo-native-app #home .mylo-chat-welcome .mylo-mascot svg {
                    display:block!important;width:76%!important;height:76%!important;
                    overflow:visible!important;filter:drop-shadow(0 9px 12px #34164c55)!important;
                  }
                  html.mylo-native-app #home .mylo-chat-welcome h2 {
                    margin:0!important;color:#f7efff!important;font-size:25px!important;
                    line-height:1.15!important;font-weight:800!important;letter-spacing:-.8px!important;
                  }
                  html.mylo-native-app #home .mylo-native-subtitle {
                    margin:7px 0 0!important;color:#a99aaf!important;font-size:11px!important;
                    line-height:1.5!important;letter-spacing:.02em!important;
                  }
                  html.mylo-native-app #home .mylo-chat-suggestions {
                    display:flex!important;justify-content:center!important;flex-wrap:wrap!important;
                    gap:7px!important;margin:20px 0 0!important;max-width:340px!important;
                  }
                  html.mylo-native-app #home .mylo-chat-suggestions button {
                    min-height:34px!important;padding:8px 11px!important;border-radius:18px!important;
                    background:#ffffff08!important;border:1px solid #ffffff19!important;
                    color:#d9cbe4!important;font-size:10px!important;
                  }
                  html.mylo-native-app #home .mylo-chat-compose {
                    position:relative!important;inset:auto!important;flex:0 0 auto!important;
                    width:100%!important;margin:0!important;padding:9px 11px!important;
                    border:1px solid #38313d!important;border-radius:23px!important;
                    background:#151218!important;box-shadow:0 8px 28px #0008!important;
                  }
                  html.mylo-native-app #home .mylo-chat-compose textarea {
                    min-height:34px!important;height:34px!important;max-height:104px!important;
                    resize:none!important;font-size:16px!important;touch-action:pan-y!important;
                  }
                  html.mylo-native-app #home .mylo-chat-compose-bottom {min-height:37px!important}
                  html.mylo-native-app #home .mylo-chat-compose-bottom button,
                  html.mylo-native-app #home .mylo-attach-button {width:37px!important;height:37px!important;min-width:37px!important}
                  html.mylo-native-app #home .mylo-chat-message {flex:0 0 auto!important}
                  html.mylo-native-app #home .mylo-menu-panel {
                    max-height:calc(100dvh - env(safe-area-inset-top) - 18px)!important;
                    overflow-y:auto!important;overscroll-behavior:contain!important;
                  }
                  @keyframes myloNativeOrbFloat {
                    0%,100% {transform:translateY(0) scale(1)}
                    50% {transform:translateY(-5px) scale(1.008)}
                  }
                  @media(max-height:560px) {
                    html.mylo-native-app #home .mylo-chat-welcome {padding:4px 0!important}
                    html.mylo-native-app #home .mylo-chat-welcome .mylo-mascot {
                      width:clamp(112px,32vh,158px)!important;height:clamp(112px,32vh,158px)!important;
                      margin-bottom:10px!important;
                    }
                    html.mylo-native-app #home .mylo-chat-suggestions {margin-top:10px!important}
                    html.mylo-native-app #home .mylo-chat-suggestions button {min-height:29px!important;padding:6px 9px!important}
                  }
                  @media(prefers-reduced-motion:reduce) {
                    html.mylo-native-app #home .mylo-chat-welcome .mylo-mascot,
                    html.mylo-native-app #home .mylo-chat-welcome .mylo-mascot * {animation:none!important;transition:none!important}
                  }
                `;
                document.head.appendChild(style);
              }
              const setWelcomeBrand = () => {
                const home = document.querySelector('#home.mylo-app-screen.active');
                document.documentElement.classList.toggle('mylo-home-active', !!home);
                const welcome = document.querySelector('#home #mylo-chat-welcome');
                if (!welcome) return;
                const heading = welcome.querySelector('h2');
                if (heading && heading.textContent.trim() !== 'Mylo') heading.textContent = 'Mylo';
                if (heading && !welcome.querySelector('.mylo-native-subtitle')) {
                  const subtitle = document.createElement('p');
                  subtitle.className = 'mylo-native-subtitle';
                  subtitle.textContent = 'Seu assistente pessoal';
                  heading.after(subtitle);
                }
              };
              setWelcomeBrand();
              if (document.body && !window.__myloNativeObserver) {
                window.__myloNativeObserver = new MutationObserver(setWelcomeBrand);
                window.__myloNativeObserver.observe(document.body, {childList:true,subtree:true});
              }
            })();
        """.trimIndent()
    }
}
