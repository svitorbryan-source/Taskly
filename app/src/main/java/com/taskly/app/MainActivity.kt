package com.taskly.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.TaskAlt
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val Ink = Color(0xFF20202A)
private val Muted = Color(0xFF777784)
private val Purple = Color(0xFF7357D9)
private val Canvas = Color(0xFFF8F8FB)
private val Border = Color(0xFFE9E8EF)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MyloApp() }
    }
}

private enum class Screen { Intro, Login, Terms, Privacy, About }

@Composable
private fun MyloApp() {
    var screen by remember { mutableStateOf(Screen.Intro) }
    var lastUsedGoogle by remember { mutableStateOf(false) }
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = Purple,
            onPrimary = Color.White,
            background = Canvas,
            surface = Color.White,
            onSurface = Ink
        )
    ) {
        Surface(Modifier.fillMaxSize(), color = Canvas) {
            when (screen) {
                Screen.Intro -> IntroScreen(onContinue = { screen = Screen.Login })
                Screen.Login -> LoginScreen(
                    lastUsedGoogle = lastUsedGoogle,
                    onGoogle = { lastUsedGoogle = true },
                    onTerms = { screen = Screen.Terms },
                    onPrivacy = { screen = Screen.Privacy },
                    onAbout = { screen = Screen.About }
                )
                Screen.Terms -> LegalScreen("Termos de Uso", onBack = { screen = Screen.Login }, body = TERMS)
                Screen.Privacy -> LegalScreen("Política de Privacidade", onBack = { screen = Screen.Login }, body = PRIVACY)
                Screen.About -> AboutScreen(onBack = { screen = Screen.Login })
            }
        }
    }
}

@Composable
private fun IntroScreen(onContinue: () -> Unit) {
    Column(
        Modifier.fillMaxSize().background(Canvas).padding(horizontal = 28.dp, vertical = 32.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Text("TASKLY", color = Purple, fontSize = 14.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
            Box(
                Modifier.size(112.dp).background(Color(0xFFEDE9FC), RoundedCornerShape(32.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.TaskAlt, contentDescription = null, tint = Purple, modifier = Modifier.size(58.dp))
            }
            Spacer(Modifier.height(30.dp))
            Text("Mylo", fontSize = 34.sp, fontWeight = FontWeight.Bold, color = Ink)
            Spacer(Modifier.height(10.dp))
            Text(
                "Seu assistente pessoal, em um só lugar.",
                color = Muted, fontSize = 16.sp, textAlign = TextAlign.Center
            )
        }
        Column {
            Button(
                onClick = onContinue,
                modifier = Modifier.fillMaxWidth().height(54.dp),
                shape = RoundedCornerShape(16.dp)
            ) { Text("Continuar", fontWeight = FontWeight.SemiBold) }
            Spacer(Modifier.height(12.dp))
            Text("Seu assistente pessoal.", color = Muted, fontSize = 12.sp, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center)
        }
    }
}

@Composable
private fun LoginScreen(
    lastUsedGoogle: Boolean,
    onGoogle: () -> Unit,
    onTerms: () -> Unit,
    onPrivacy: () -> Unit,
    onAbout: () -> Unit
) {
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp, vertical = 30.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(Modifier.height(54.dp))
        Box(Modifier.size(76.dp).background(Color(0xFFEDE9FC), RoundedCornerShape(24.dp)), contentAlignment = Alignment.Center) {
            Icon(Icons.Default.TaskAlt, contentDescription = null, tint = Purple, modifier = Modifier.size(40.dp))
        }
        Spacer(Modifier.height(24.dp))
        Text("Entrar no Mylo", fontSize = 27.sp, fontWeight = FontWeight.Bold, color = Ink)
        Spacer(Modifier.height(8.dp))
        Text("A autenticação da conta será conectada ao serviço Mylo.", color = Muted, fontSize = 14.sp)
        Spacer(Modifier.height(38.dp))
        OutlinedButton(
            onClick = onGoogle,
            enabled = false,
            modifier = Modifier.fillMaxWidth().height(56.dp),
            shape = RoundedCornerShape(15.dp),
            colors = ButtonDefaults.outlinedButtonColors(contentColor = Ink),
            border = androidx.compose.foundation.BorderStroke(1.dp, Border)
        ) {
            Text("G", color = Color(0xFF4285F4), fontSize = 20.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.width(12.dp))
            Text("Google — integração em preparação", fontWeight = FontWeight.SemiBold)
        }
        if (lastUsedGoogle) {
            Spacer(Modifier.height(10.dp))
            Surface(color = Color(0xFFEDE9FC), shape = RoundedCornerShape(50)) {
                Text("Último método usado", color = Purple, fontSize = 11.sp, modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp))
            }
        }
        Spacer(Modifier.weight(1f, fill = false))
        Spacer(Modifier.height(80.dp))
        Row(horizontalArrangement = Arrangement.Center, modifier = Modifier.fillMaxWidth()) {
            Text("Termos de Uso", color = Purple, fontSize = 12.sp, modifier = Modifier.clickable { onTerms() })
            Text("  •  ", color = Muted, fontSize = 12.sp)
            Text("Privacidade", color = Purple, fontSize = 12.sp, modifier = Modifier.clickable { onPrivacy() })
        }
        Spacer(Modifier.height(18.dp))
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.clickable { onAbout() }) {
            Icon(Icons.Default.Info, contentDescription = null, tint = Muted, modifier = Modifier.size(15.dp))
            Spacer(Modifier.width(6.dp))
            Text("Sobre o aplicativo", color = Muted, fontSize = 12.sp)
        }
        Spacer(Modifier.height(18.dp))
    }
}

@Composable
private fun LegalScreen(title: String, onBack: () -> Unit, body: String) {
    Column(Modifier.fillMaxSize().background(Canvas)) {
        Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Voltar") }
            Text(title, fontSize = 19.sp, fontWeight = FontWeight.SemiBold, color = Ink)
        }
        Text(body, color = Muted, fontSize = 14.sp, lineHeight = 22.sp, modifier = Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 24.dp, vertical = 12.dp))
    }
}

@Composable
private fun AboutScreen(onBack: () -> Unit) {
    Column(Modifier.fillMaxSize().background(Canvas)) {
        Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Voltar") }
            Text("Sobre o aplicativo", fontSize = 19.sp, fontWeight = FontWeight.SemiBold, color = Ink)
        }
        Column(Modifier.fillMaxWidth().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Icons.Default.TaskAlt, contentDescription = null, tint = Purple, modifier = Modifier.size(54.dp))
            Spacer(Modifier.height(16.dp))
            Text("Mylo", color = Ink, fontSize = 25.sp, fontWeight = FontWeight.Bold)
            Text("Versão 1.0.0", color = Muted, fontSize = 13.sp)
            Spacer(Modifier.height(24.dp))
            Text(
                "Assistente pessoal com inteligência artificial e integrações nativas com o Android.",
                color = Muted, fontSize = 14.sp, lineHeight = 22.sp, textAlign = TextAlign.Center
            )
        }
    }
}

private const val TERMS = """Termos de Uso — Mylo

O Mylo é um aplicativo de organização pessoal. Ao utilizar o aplicativo, você concorda em usá-lo de forma lícita e responsável.

Conta
O acesso é realizado por autenticação com Google. Você é responsável por manter a segurança da sua conta Google.

Uso do aplicativo
Não utilize o Mylo para atividades ilegais ou para interferir no funcionamento do serviço.

Disponibilidade
O aplicativo é fornecido como está. Recursos e condições podem ser atualizados em versões futuras.

Contato
Informações de contato e suporte serão disponibilizadas nesta página antes da publicação pública."""
private const val PRIVACY = """Política de Privacidade — Mylo

Esta versão inicial do Mylo utiliza autenticação Google como método de acesso.

Dados
Os dados de conta necessários à autenticação podem incluir identificador da conta, nome e endereço de e-mail fornecidos pelo Google. As tarefas e demais informações pessoais serão tratadas conforme a infraestrutura de armazenamento configurada para o aplicativo.

Uso
Os dados são utilizados para autenticar o usuário e fornecer as funcionalidades do Mylo. Não vendemos dados pessoais.

Segurança
São adotadas medidas técnicas razoáveis para proteger as informações. Nenhum sistema oferece segurança absoluta.

Direitos
O usuário poderá solicitar informações, correção ou exclusão de dados pelos canais de contato que serão publicados antes do lançamento.

Esta política é um texto inicial e deverá ser revisada para refletir os serviços efetivamente integrados antes da distribuição pública."""
