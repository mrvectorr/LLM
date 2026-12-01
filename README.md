# 🤖 IT-Servicedesk Bot & Enterprise KI-Plattform

[![Azure Data Zone EU](https://img.shields.io/badge/Azure-Data%20Zone%20EU-0078D4?style=flat-square&logo=microsoftazure)](https://azure.microsoft.com/)
[![100% Serverless](https://img.shields.io/badge/Architecture-100%25%20PaaS%20%2F%20Serverless-success?style=flat-square)](https://azure.microsoft.com/)
[![DSGVO / Tenant-AVV](https://img.shields.io/badge/Compliance-DSGVO%20%26%20Tenant--AVV-blue?style=flat-square)](#3-sicherheit-datenschutz--finops)
[![Human-in-the-Loop](https://img.shields.io/badge/Pilot-Human--in--the--Loop-orange?style=flat-square)](#1-betriebsmodus--ausbaustufen)

Ein DSGVO-konformes, vollständig serverless betriebenes Multi-Agenten-System in **Microsoft Azure (Data Zone EU)** zur Entlastung des IT-Supports in **Freshservice**[span_0](start_span)[span_0](end_span)[span_1](start_span)[span_1](end_span). Die Plattform dient gleichzeitig als skalierbare Unternehmens-Blaupause für weitere Fachbereiche (HR, Einkauf, Produktion, Engineering/DEV)[span_2](start_span)[span_2](end_span).

---

## 1. Betriebsmodus & Ausbaustufen

* **Stufe 1 – Pilot (100 % Human-in-the-Loop):**
  * **Isolierte KI-Test-Queue:** Die KI bearbeitet anfangs ausschließlich Tickets aus einer eigenen Test-Queue, bevor schrittweise weitere Support-Queues freigeschaltet werden[span_3](start_span)[span_3](end_span).
  * **Keine autonomen Kundenantworten:** Im Pilot schreibt die KI **niemals** öffentliche Antworten (`Public Replies`) und schließt keine Tickets – alle Vorschläge landen ausschließlich als interne Notiz (`Private Note`)[span_4](start_span)[span_4](end_span).
* **Stufe 2 – Teilautomation & Multi-Language Hotline:**
  * Freigegebene Standard-Antworten, **MS-Teams-Self-Service-Bot** sowie eine **24/7-Voice- & TTS-Hotline** (Deutsch, Englisch & weitere Sprachen) über *Azure Communication Services* & *Speech Services (EU)*[span_5](start_span)[span_5](end_span).
* **Stufe 3 – Vollautomation & Abteilungs-Skalierung:**
  * Übertragung der Architektur auf weitere Fachabteilungen (**HR, Einkauf/ERP, Produktion**) sowie ein isoliertes **Engineering/DEV-Projekt** (VS Code + Continue/Cline ohne teure GitHub-Copilot-Seats)[span_6](start_span)[span_6](end_span).

---

## 2. Die 4 Spezial-Agenten & Wissens-Sync

* **Agent 1: Prio-Bot & Pflichtfeld-Check (`gpt-4.1-mini`):**
  * Prüft Prioritäten nur bei Bedarf anhand der **bestehenden Prioritäts-Matrix** (in Phase 1 zuerst als interne Prüf-Notiz, danach vollautomatisch) und kontrolliert bei PC-Problemen die Computernummer in der **Freshservice CMDB**[span_7](start_span)[span_7](end_span).
* **Agent 2: Mehrsprachiger Wissens- & Lösungs-Agent (`gpt-4.1`):**
  * Erkennt automatisch **Deutsch, Englisch und weitere Sprachen**, durchsucht den internen Wissens-Index und recherchiert unbekannte Fehlercodes nach strengem **PII-Filter** über *Grounding with Bing Search*[span_8](start_span)[span_8](end_span).
* **Agent 3: Endanwender-Doku & Aktualitäts-Audit (`gpt-4.1` / `mini`):**
  * Dokumentiert häufig auftretende Probleme als verständliche **Endanwender-KB-Artikel im Status Entwurf (`Draft`)** zur Prüfung und Genehmigung durch die IT (macht damit alle anderen Agenten schlauer)[span_9](start_span)[span_9](end_span).
  * Führt **wöchentlich** einen Check auf abgelaufene sowie inhaltlich veraltete Lösungen durch und benachrichtigt die Ersteller automatisch per E-Mail[span_10](start_span)[span_10](end_span).
* **Agent 4: Hardware Lifecycle Management Agent:**
  * Erkennt fällige Leasing-Austausche (aus Datenbank oder IT-Trigger), plant Termine direkt mit dem Mitarbeiter und stößt über **Intune / Autopilot** die Zero-Touch-Vorkonfiguration an (Einschalten + wenige Klicks)[span_11](start_span)[span_11](end_span).
* **Ganzheitlicher Wissens-Sync (`Azure AI Search`):**
  * Synchronisiert automatisch Freshservice KB, neue Lösungsartikel, gelöste Tickets, SharePoint / IT-Wiki und weitere Infos anonymisiert in den Vektor-Speicher[span_12](start_span)[span_12](end_span).

---

## 3. Sicherheit, Datenschutz & FinOps

* **100 % Azure PaaS / Serverless:** Keine lokalen Server und keine dauerhaft laufenden IaaS-VMs (kein OS-Patching)[span_13](start_span)[span_13](end_span)[span_14](start_span)[span_14](end_span).
* **Data Zone EU & Tenant-AVV:** Alle KI-Modelle laufen ausschließlich als `DataZoneStandard` in der EU – bereits durch den bestehenden **Microsoft Tenant-AVV** abgedeckt (kein Modell-Training mit Firmendaten, *Zero Data Retention*)[span_15](start_span)[span_15](end_span).
* **Zero-Trust & Guardrails:** Passwortlose Auth via **Entra ID Managed Identity & RBAC**, Secrets im **Azure Key Vault**, Pre-/Post-Flight-Kollisionsschutz (bricht sofort ab, sobald ein Techniker das Ticket öffnet) und **Azure Prompt Shields**[span_16](start_span)[span_16](end_span).
* **Wirtschaftlichkeit (FinOps):**
  * **Stufe 1 (1.000 Tickets/Monat):** ca. **9 € – 18 € / Monat** (mit hartem 20-€-Budgetdeckel & 15k TPM Limit)[span_17](start_span)[span_17](end_span).
  * **Lizenz-Ersparnis:** Durch zentrales Pay-as-you-go + *Open WebUI (SSO)* / *Copilot Basis (0 €)* entfallen teure Pro-Kopf-Sitzplatzabos[span_18](start_span)[span_18](end_span).

---

## 4. Projekt-Struktur & Schnellstart

```text
├── agents/          # System-Prompts, Prio-Matrix-Regeln & Foundry Setup-Skript
├── functions/       # Azure Functions (Webhook, Kollisionsschutz, Doku-Audit, Lifecycle, Sync)
├── infra/           # Infrastructure-as-Code (Bicep für Data Zone EU, RBAC & FinOps)
├── dashboard/       # Interaktiver Architektur-Blueprint & FinOps-Rechner (HTML/CSS/JS)
└── README.md
