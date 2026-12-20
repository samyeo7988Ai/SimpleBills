
package com.sambusiness.app

import android.app.Activity
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.content.Intent
import android.net.Uri
import android.webkit.WebView
import android.print.PrintManager
import android.print.PrintAttributes
import android.webkit.WebViewClient
import android.webkit.WebChromeClient
import android.webkit.ValueCallback
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient.FileChooserParams
import android.widget.Toast

class MainActivity : Activity() {

    private var bluetoothAdapter: BluetoothAdapter? = null
    private var selectedPrinter: BluetoothDevice? = null
    private val REQUEST_BLUETOOTH_PERMISSION = 2001
    private lateinit var webView: WebView
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private var backupJson: String? = null

    companion object {
        private const val REQUEST_IMPORT = 1001
        private const val REQUEST_EXPORT = 1002
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)

        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.databaseEnabled = true

        webView.addJavascriptInterface(
            AndroidBridge(), "AndroidBridge"
        )

        webView.webViewClient = WebViewClient()

        webView.webChromeClient = object : WebChromeClient() {

            override fun onShowFileChooser(
                view: WebView?,
                callback: ValueCallback<Array<Uri>>?,
                params: FileChooserParams?
            ): Boolean {

                fileCallback?.onReceiveValue(null)
                fileCallback = callback

                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT)
                intent.addCategory(Intent.CATEGORY_OPENABLE)
                intent.type = "application/json"

                startActivityForResult(intent, REQUEST_IMPORT)
                return true
            }
        }

        requestBluetoothPermission()
        setContentView(webView)
        val bluetoothManager =
    getSystemService(BLUETOOTH_SERVICE) as BluetoothManager

bluetoothAdapter = bluetoothManager.adapter

        webView.loadUrl(
            "https://samyeo7988ai.github.io/SimpleBills/"
        )
    }

    private fun hasBluetoothPermission(): Boolean {
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) ==
            PackageManager.PERMISSION_GRANTED
    } else {
        true
    }
}
    
    private fun requestBluetoothPermission() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
        !hasBluetoothPermission()
    ) {
        requestPermissions(
            arrayOf(Manifest.permission.BLUETOOTH_CONNECT),
            REQUEST_BLUETOOTH_PERMISSION
        )
    }
}

    private fun getPairedPrinters(): String {
    if (!hasBluetoothPermission()) {
        return "BLUETOOTH_PERMISSION_REQUIRED"
    }

    val adapter = bluetoothAdapter
        ?: return "BLUETOOTH_NOT_AVAILABLE"

    if (!adapter.isEnabled) {
        return "BLUETOOTH_OFF"
    }

    return adapter.bondedDevices
        .joinToString("\n") { device ->
            "${device.name} | ${device.address}"
        }
}
    
    inner class AndroidBridge {
        
@JavascriptInterface
fun printPage() {
    runOnUiThread {
        try {
            val printManager =
                getSystemService(PRINT_SERVICE) as PrintManager

            val printAdapter =
                webView.createPrintDocumentAdapter("SAM BUSINESS")

            printManager.print(
                "SAM BUSINESS",
                printAdapter,
                PrintAttributes.Builder().build()
            )
        } catch (e: Exception) {
            Toast.makeText(
                this@MainActivity,
                "打印启动失败：" + e.message,
                Toast.LENGTH_LONG
            ).show()
        }
    }
}
        @JavascriptInterface
fun getPairedPrinters(): String {
    return this@MainActivity.getPairedPrinters()
}

        @JavascriptInterface
        fun saveBackup(json: String) {
            runOnUiThread {
                backupJson = json

                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT)
                intent.addCategory(Intent.CATEGORY_OPENABLE)
                intent.type = "application/json"
                intent.putExtra(
                    Intent.EXTRA_TITLE,
                    "SAM-BUSINESS-backup.json"
                )

                startActivityForResult(intent, REQUEST_EXPORT)
            }
        }
    }

    @Deprecated("Deprecated in Android")
    override fun onRequestPermissionsResult(
    requestCode: Int,
    permissions: Array<out String>,
    grantResults: IntArray
) {
    super.onRequestPermissionsResult(
        requestCode, permissions, grantResults
    )

    if (requestCode == REQUEST_BLUETOOTH_PERMISSION) {
        if (grantResults.isNotEmpty() &&
            grantResults[0] == PackageManager.PERMISSION_GRANTED
        ) {
            Toast.makeText(
                this,
                "蓝牙权限已允许",
                Toast.LENGTH_SHORT
            ).show()
        } else {
            Toast.makeText(
                this,
                "需要允许蓝牙权限",
                Toast.LENGTH_LONG
            ).show()
        }
    }
}
    override fun onActivityResult(
        requestCode: Int,
        resultCode: Int,
        data: Intent?
    ) {
        super.onActivityResult(requestCode, resultCode, data)

        if (requestCode == REQUEST_IMPORT) {
            val result = if (
                resultCode == RESULT_OK && data?.data != null
            ) arrayOf(data.data!!) else null

            fileCallback?.onReceiveValue(result)
            fileCallback = null
        }

        if (requestCode == REQUEST_EXPORT) {
            if (resultCode == RESULT_OK && data?.data != null) {
                try {
                    contentResolver.openOutputStream(data.data!!)?.use {
                        it.write(backupJson?.toByteArray(Charsets.UTF_8))
                    }
                    Toast.makeText(
                        this, "备份保存成功", Toast.LENGTH_LONG
                    ).show()
                } catch (e: Exception) {
                    Toast.makeText(
                        this, "备份保存失败", Toast.LENGTH_LONG
                    ).show()
                }
            }
            backupJson = null
        }
    }

    @Deprecated("Deprecated in Android")
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
