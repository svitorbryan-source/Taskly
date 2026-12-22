package com.taskly.app

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Bundle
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
        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.loadsImagesAutomatically = true
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
            webChromeClient = WebChromeClient()
            webViewClient = object : WebViewClient() {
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
    }
}
