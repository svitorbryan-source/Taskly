package com.taskly.app

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.ContactsContract

/**
 * Native Android actions exposed to the Mylo assistant.
 *
 * These helpers run locally on the device. They do not upload contacts or
 * message contents to the backend. The caller must request runtime
 * permissions before invoking protected operations.
 */
data class MyloContact(
    val displayName: String,
    val phoneNumber: String
)

object AndroidAssistantBridge {

    fun hasContactsPermission(context: Context): Boolean =
        context.checkSelfPermission(Manifest.permission.READ_CONTACTS) ==
            PackageManager.PERMISSION_GRANTED

    /**
     * Searches the local address book. READ_CONTACTS must be granted first.
     * Results are returned only to the calling app process.
     */
    fun findContacts(
        context: Context,
        query: String,
        limit: Int = 20
    ): List<MyloContact> {
        require(query.isNotBlank()) { "Informe um nome ou número para pesquisar." }
        require(limit in 1..100) { "O limite deve estar entre 1 e 100." }
        check(hasContactsPermission(context)) {
            "A permissão de contatos ainda não foi concedida."
        }

        val projection = arrayOf(
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
            ContactsContract.CommonDataKinds.Phone.NUMBER
        )
        val selection =
            "${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} LIKE ? OR " +
                "${ContactsContract.CommonDataKinds.Phone.NUMBER} LIKE ?"
        val search = "%${query.trim()}%"
        val results = mutableListOf<MyloContact>()

        context.contentResolver.query(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            projection,
            selection,
            arrayOf(search, search),
            "${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} COLLATE LOCALIZED ASC"
        )?.use { cursor ->
            val nameColumn = cursor.getColumnIndexOrThrow(
                ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME
            )
            val numberColumn = cursor.getColumnIndexOrThrow(
                ContactsContract.CommonDataKinds.Phone.NUMBER
            )

            while (cursor.moveToNext() && results.size < limit) {
                val name = cursor.getString(nameColumn).orEmpty()
                val number = cursor.getString(numberColumn).orEmpty()
                if (name.isNotBlank() && number.isNotBlank()) {
                    results += MyloContact(name, number)
                }
            }
        }
        return results.distinctBy { "${it.displayName.lowercase()}|${it.phoneNumber}" }
    }

    /**
     * Uses Android's contact picker. The user chooses what to share with Mylo;
     * this flow does not require broad address-book access.
     */
    fun contactPickerIntent(): Intent =
        Intent(Intent.ACTION_PICK).apply {
            type = ContactsContract.CommonDataKinds.Phone.CONTENT_TYPE
        }

    /**
     * Opens a WhatsApp conversation with an optional prefilled message.
     * Android/WhatsApp performs the final handoff; this does not send the
     * message automatically.
     *
     * Supply the phone number in international format, including country
     * code, for example 5511999999999.
     */
    fun openWhatsAppChatIntent(phoneNumber: String, message: String? = null): Intent {
        val digits = phoneNumber.filter(Char::isDigit)
        require(digits.length in 8..15) { "Número de telefone inválido." }

        val uri = Uri.Builder()
            .scheme("https")
            .authority("wa.me")
            .appendPath(digits)
            .apply {
                if (!message.isNullOrBlank()) {
                    appendQueryParameter("text", message)
                }
            }
            .build()

        return Intent(Intent.ACTION_VIEW, uri)
    }

    fun openWhatsAppChat(
        context: Context,
        phoneNumber: String,
        message: String? = null
    ) {
        context.startActivity(openWhatsAppChatIntent(phoneNumber, message))
    }

    /** Opens the system dialer with the number filled in; it does not place a call. */
    fun dialIntent(phoneNumber: String): Intent {
        val number = phoneNumber.trim()
        require(number.isNotBlank()) { "Número de telefone não informado." }
        return Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", number, null))
    }

    fun openDialer(context: Context, phoneNumber: String) {
        context.startActivity(dialIntent(phoneNumber))
    }

    /** Opens an email app with a draft; the user reviews and sends it. */
    fun composeEmailIntent(
        recipient: String,
        subject: String = "",
        body: String = ""
    ): Intent {
        val uri = Uri.fromParts("mailto", recipient.trim(), null)
        return Intent(Intent.ACTION_SENDTO, uri).apply {
            putExtra(Intent.EXTRA_SUBJECT, subject)
            putExtra(Intent.EXTRA_TEXT, body)
        }
    }

    fun composeEmail(
        context: Context,
        recipient: String,
        subject: String = "",
        body: String = ""
    ) {
        context.startActivity(composeEmailIntent(recipient, subject, body))
    }
}
