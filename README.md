# 🤖 IT-Servicedesk Bot & Enterprise KI-Plattform (Microsoft Azure PaaS)

[![Azure Data Zone EU](https://img.shields.io/badge/Azure-Data%20Zone%20EU-0078D4?style=flat-square&logo=microsoftazure)](https://azure.microsoft.com/)
[![Serverless](https://img.shields.io/badge/Architecture-100%25%20PaaS%20%2F%20Serverless-success?style=flat-square)](https://azure.microsoft.com/)
[![DSGVO / Tenant-AVV](https://img.shields.io/badge/Compliance-DSGVO%20%26%20Microsoft%20AVV-blue?style=flat-square)](#5-sicherheit-datenschutz-dsgvo--guardrails)
[![Human-in-the-Loop](https://img.shields.io/badge/Pilot-100%25%20Human--in--the--Loop-orange?style=flat-square)](#2-betriebsmodus--ausbaustufen)
[![FinOps](https://img.shields.io/badge/FinOps-9%E2%82%AC%E2%80%9318%E2%82%AC%20%2F%20Monat-brightgreen?style=flat-square)](#6-wirtschaftlichkeit--finops)

Ein DSGVO-konformes, vollständig serverless betriebenes Multi-Agenten-System im bestehenden **Microsoft-Enterprise-Tenant (Data Zone EU)** zur Entlastung des IT-Supports in **Freshservice**. Gleichzeitig dient die Plattform als modulare Unternehmens-Blaupause für weitere Fachbereiche (HR, Einkauf/ERP, Produktion, Engineering/DEV).

---

## 📋 Inhaltsverzeichnis

1. [Projektziel & Architektur-Highlights](#1-projektziel--architektur-highlights)
2. [Betriebsmodus & Ausbaustufen](#2-betriebsmodus--ausbaustufen)
3. [Die 4 Spezial-Agenten & Ganzheitlicher Wissens-Sync](#3-die-4-spezial-agenten--ganzheitlicher-wissens-sync)
4. [Systemarchitektur & Datenfluss](#4-systemarchitektur--datenfluss)
5. [Sicherheit, Datenschutz (DSGVO) & Guardrails](#5-sicherheit-datenschutz-dsgvo--guardrails)
6. [Wirtschaftlichkeit & FinOps](#6-wirtschaftlichkeit--finops)
7. [Repository-Struktur & Schnellstart](#7-repository-struktur--schnellstart)

---

## 1. Projektziel & Architektur-Highlights

* **100 % Azure PaaS / Serverless (0 % IaaS):** Keine lokalen Server, keine dauerhaft laufenden virtuellen Maschinen (VMs) und kein Betriebssystem-Patching. Alle Prozesse laufen ereignisgesteuert über **Azure Functions (Python 3.11)** und **Azure Logic Apps**.
* **Rechtssicherheit ohne neue Verträge:** Betrieb ausschließlich in der **Data Zone EU** (`DataZoneStandard`) unter dem bestehenden **Microsoft Tenant-AVV** – ohne Modell-Training mit Firmendaten und mit *Zero Data Retention*.
* **Mehrsprachigkeit (DE / EN + Weitere):** Automatische Spracherkennung in Tickets, Wissensabfragen und Sprachausgabe für Deutsch, Englisch und weitere Unternehmenssprachen.
* **Extrem wirtschaftlich (FinOps):** Durch Smart-Model-Routing (`gpt-4.1-mini` + `gpt-4.1`) und Pay-as-you-go liegen die laufenden Kosten in Stufe 1 bei **ca. 9 € – 18 € / Monat** (bei 1.000 Tickets).
* **Unternehmensweite Skalierbarkeit:** Dieselbe Architektur-Grundbasis trägt beliebig viele weitere isolierte Fachbereichs-Agenten (HR, Einkauf, Produktion) sowie ein abgeschottetes **Engineering/DEV-Projekt** (VS Code mit Continue/Cline ohne teure GitHub-Copilot-Seats).

---

## 2. Betriebsmodus & Ausbaustufen

### Stufe 1 – Pilot & Test-Queue (100 % Human-in-the-Loop)
* **Isolierte KI-Test-Queue:** In der Testphase greift die KI ausschließlich Tickets auf, die gezielt in eine eigene **KI-Test-Queue** geleitet werden. Erst nach erfolgreicher Validierung wird die Bearbeitung schrittweise auf weitere Support-Queues ausgeweitet.
* **Keine autonomen Kundenantworten:** Im Pilot schreibt die KI **niemals** öffentliche Antworten (`Public Replies`) an Endanwender und schließt keine Tickets. Alle Analysen, Prio-Vorschläge und Antwortentwürfe landen ausschließlich als interne Notiz (`Private Note`, `private: true`).
* **Doku nur als Entwurf:** Neue Knowledge-Base-Artikel werden ausschließlich als unveröffentlichter Entwurf (`Draft`, `status: 1`) zur Prüfung und Genehmigung durch den IT-Mitarbeiter gespeichert.

### Stufe 2 – Teilautomation & Multi-Language Hotline
* Freigegebene Standard-Antworten für wiederkehrende Routineanfragen (z. B. VPN, Passwort-Reset) sowie ein **MS-Teams-Self-Service-Bot**.
* **Multi-Language Voice- & TTS-Hotline-Agent** (Deutsch, Englisch und weitere Sprachen) über *Azure Communication Services* und *Azure AI Speech (Data Zone EU)* für 24/7-Anrufannahme, Echtzeit-Wissensabgleich und automatische Ticket-Anlage.

### Stufe 3 – Vollautomation & Abteilungs-Skalierung
* Modulare Übertragung derselben Architektur-Blaupause auf weitere Fachabteilungen (**HR, Einkauf/ERP, Produktion, Qualitätswesen**) – jeweils mit eigenen Agenten, separater Orchestrierung und strikt per RBAC getrennten Wissensspeichern.
* **Isoliertes Engineering/DEV-Projekt:** Eigenes Foundry-Projekt in der Data Zone EU für Software-Entwickler (VS Code + Continue/Cline) mit deaktivierter Websuche zum Schutz von Quellcode-IP – ersetzt teure Pro-Kopf-GitHub-Lizenzen.
* **Mitarbeiter-Zugang ohne Seat-Abos:** Kombination aus kostenlosem **M365 Copilot Chat (Basis – 0 €)** und internem Firmen-KI-Portal (**Open WebUI** mit Entra ID SSO & Desktop-App/PWA).

---

## 3. Die 4 Spezial-Agenten & Ganzheitlicher Wissens-Sync

### Agent 1 – Prio-Bot (Bestehende Matrix) & Pflichtfeld-Check (`gpt-4.1-mini`)
* **Bedingte Priorisierung:** Prüft und bewertet die Priorität nur dann, wenn im Ticket oder Prozess eine Priorität angefragt bzw. erforderlich ist, und wendet dabei automatisch die **bestehende Prioritäts-Matrix** an.
* **Stufenweise Freigabe:** In **Phase 1 (Testphase)** schreibt Agent 1 seine Prio-Einstufung samt Begründung zunächst als **interne Notiz (`Private Note`)** zur Überprüfung durch den IT-Mitarbeiter. Nach Freigabe arbeitet er in **Phase 2 vollautomatisiert**.
* **CMDB-Pflichtfeldprüfung:** Kontrolliert bei PC- und Hardware-Problemen, ob eine gültige Computernummer im Ticket oder über die **Freshservice Asset-CMDB** hinterlegt ist, und routet das Ticket an die Ziel-Fachgruppe.

### Agent 2 – Mehrsprachiger Wissens- & Lösungs-Agent (`gpt-4.1`)
* **Mehrsprachige Verarbeitung:** Erkennt automatisch **Deutsch, Englisch und weitere Sprachen** im Ticket und formuliert Analyse sowie Antwortentwurf in der passenden Sprache.
* **Internes RAG & Anonymisierte Web-Recherche:** Durchsucht primär den ganzheitlichen internen Wissens-Index (`Score >= 0.78`). Bei unbekannten Fehlercodes entfernt ein deterministischer **PII-Filter** vorab alle Namen, E-Mails, IPs und Hostnamen und sucht ausschließlich nach dem neutralen Fehlercode über **Grounding with Bing Search**.
* **Strukturierte Private Note:** Speichert 1. Problem-Zusammenfassung, 2. Gefundene Quellen, 3. Technische Prüfschritte und 4. Antwortentwurf als interne Notiz.

### Agent 3 – Endanwender-Doku & Wöchentlicher Aktualitäts-Audit (`gpt-4.1` & `gpt-4.1-mini`)
* **Endanwender-KB-Entwürfe:** Erkennt wiederkehrende, häufig auftretende Probleme, formuliert daraus verständliche neue Knowledge-Base-Artikel für Endanwender und speichert sie als **Entwurf (`Draft`, `status: 1`)**. Der IT-Mitarbeiter prüft den Entwurf und sendet ihn zur Genehmigung.
* **Wissens-Multiplikator:** Freigegebene Artikel fließen direkt in den Wissens-Index zurück und erweitern damit automatisch das Wissen für alle anderen Agenten.
* **Wöchentlicher Aktualitäts-Check:** Prüft jede Woche alle Artikel auf **abgelaufene Lösungen** sowie auf **noch nicht abgelaufene, aber inhaltlich veraltete Artikel** (z. B. bei Widerspruch zu neuen Ticket-Lösungen) und benachrichtigt die jeweiligen Ersteller automatisch per E-Mail über Microsoft Graph.

### Agent 4 – Hardware Lifecycle Management Agent (`gpt-4.1-mini` / `gpt-4.1`)
* **Proaktiver Leasing-Austausch:** Erkennt fällige Hardware- und Leasing-Austausche automatisch aus der Asset-Datenbank (oder durch einen IT-Trigger).
* **Mitarbeiter-Terminplanung:** Kontaktiert den betroffenen Mitarbeiter frühzeitig, klärt Bedarf/Zubehör und stimmt den Austauschtermin ab.
* **Zero-Touch Vorkonfiguration & Zuweisung:** Stößt über **Microsoft Intune / Windows Autopilot** die automatische Vorkonfiguration, Installation und Benutzerzuweisung des neuen Geräts an – sodass der Mitarbeiter das Gerät bei Erhalt nur einschalten und wenige Klicks ausführen muss.

### Ganzheitlicher Wissens-Sync (`Azure AI Search`)
* Synchronisiert vollautomatisch alle freigegebenen Wissensquellen anonymisiert in den mehrsprachigen Vektor-Speicher:
  1. Bestehende Freshservice Knowledge Base
  2. Neue Lösungsartikel (inklusive der durch Agent 3 erstellten Endanwender-Artikel)
  3. Neu gelöste Tickets
  4. SharePoint Online / Internes IT-Wiki
  5. Weitere freigegebene Fachinformationen

---

## 4. Systemarchitektur & Datenfluss

```mermaid
flowchart LR
    subgraph EXT["1. Eingangs- & Quellsysteme"]
        direction TB
        FS_QUEUE["Freshservice KI-Test-Queue & CMDB<br/>Testphase: Eigene Queue -> Schrittweise mehr<br/>Freshservice REST API v2 & Asset-CMDB"]
        VOICE_HOTLINE["Ausbaustufe 2: Multi-Language Hotline<br/>DE / EN / weitere Sprachen (24/7 Voice & TTS)<br/>Azure Comm. Services + Speech (Data Zone EU)"]
        NIGHTLY_SYNC["Ganzheitlicher Wissens-Sync<br/>KB, neue Lösungsartikel, gelöste Tickets,<br/>SharePoint / IT-Wiki & weitere Infos"]
    end

    subgraph CORE["2. Steuerung & Guardrails (100 % Azure PaaS)"]
        direction TB
        ORCHESTRATOR["Serverless Orchestrator & Kollisionsschutz<br/>Spracherkennung (DE/EN/+) | PII-Filter | Audit-Log<br/>Azure Functions (Python 3.11) + Key Vault"]
    end

    subgraph AGENTS["3. Spezialisierte KI-Agenten (Data Zone EU)"]
        direction TB
        AGENT_1["Agent 1: Prio-Bot (Bestehende Matrix)<br/>Prio nur bei Anfrage | Phase 1: Interne Notiz,<br/>danach vollautomatisch | CMDB-Check"]
        AGENT_2["Agent 2: Wissens- & Lösungs-Agent<br/>Mehrsprachige Analyse (DE/EN/+) | Private Note<br/>Modell: gpt-4.1 (Data Zone EU)"]
        AGENT_3["Agent 3: Endanwender-Doku & Audit<br/>Haeufige Probleme -> KB-Draft (IT-Genehmigung)<br/>Woechentl. Check (abgelaufen & veraltet) -> Mail"]
        LIFECYCLE_AGENT["Agent 4: Hardware Lifecycle Agent<br/>Leasing-Tausch (DB/IT) | Mitarbeiter-Terminplanung<br/>Zero-Touch Setup (Einschalten + wenige Klicks)"]
    end

    subgraph KNOWLEDGE["4. Wachsendes Wissen & Externe Suche"]
        direction TB
        VECTOR_STORE[("Ganzheitlicher Wissens-Index (RAG)<br/>KB, Loesungsartikel, Tickets, Wiki & Infos<br/>Erweitert Wissen aller Agenten (Data Zone EU)")]
        BING_GROUNDING["Anonymisierte Web-Recherche<br/>Nur neutrale Fehlercodes (PII-gefiltert)<br/>Grounding with Bing Search"]
    end

    FS_QUEUE -->|"1. Test-Queue Trigger"| ORCHESTRATOR
    ORCHESTRATOR <-->|"2. Prio-Bot & Matrix"| AGENT_1
    ORCHESTRATOR <-->|"3. Loesungs-Analyse"| AGENT_2
    AGENT_2 <-->|"4. Wissensabfrage"| VECTOR_STORE
    AGENT_2 <-->|"5. Fehlercode-Suche"| BING_GROUNDING
    ORCHESTRATOR -->|"6. Nur Private Note"| FS_QUEUE
    FS_QUEUE -->|"7. Haeufige Probleme / Audit"| AGENT_3
    AGENT_3 -->|"7b. KB-Draft & Ersteller-Mail"| FS_QUEUE
    NIGHTLY_SYNC -->|"8. Wissens-Sync"| VECTOR_STORE
    FS_QUEUE <-->|"9. Leasing & Zero-Touch"| LIFECYCLE_AGENT
    VOICE_HOTLINE <-->|"10. Multi-Language Stream"| AGENT_2
