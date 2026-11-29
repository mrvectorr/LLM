(function () {
  "use strict";

  // =========================================================================
  // 1. SPEZIFIKATIONEN FÜR ANSICHT 1 (IT-SERVICEDESK BOT)
  // =========================================================================
  const SERVICEDESK_NODES = {
    FS_QUEUE: {
      category: "Eingang, Testphase & CMDB • Freshservice ITSM",
      title: "Isolierte KI-Test-Queue & Asset-CMDB (Schrittweiser Rollout)",
      what: "In der Testphase greift die KI ausschließlich Tickets auf, die in eine eigene KI-Test-Queue geleitet werden. Erst nach erfolgreicher Validierung wird die Bearbeitung schrittweise auf weitere Support-Queues ausgeweitet. Parallel gleicht die CMDB zugewiesene Hardware-Assets und Leasing-Laufzeiten ab.",
      tools: "Freshservice ITSM • Dedizierte KI-Test-Queue • Workflow Automator • Freshservice REST API v2 • Asset-CMDB",
      where: "Freshservice Admin → Agentengruppen (Test-Queue „KI-Triage“), Workflow Automator & Assets (CMDB)",
      how: [
        "Warum eine eigene Test-Queue: Der produktive Support-Alltag bleibt in der Pilotphase komplett geschützt; nur gezielt zugewiesene Test-Tickets werden durch die KI bearbeitet.",
        "Nach erfolgreicher Abnahme in der Test-Queue erfolgt die schrittweise Freischaltung weiterer Kategorien und Fachgruppen.",
        "Dedizierter technischer Service-Account („KI-Assistent“) mit minimalen API-Rechten."
      ],
      blocked: [
        "Tickets außerhalb der freigegebenen KI-Test-Queue werden in der Pilotphase vollständig ignoriert.",
        "Keine öffentlichen Kundenantworten (Public Replies) und kein eigenständiges Schließen in Phase 1."
      ],
      security: "TLS-1.3-Verschlüsselung; API-Key liegt hardwareverschlüsselt im Azure Key Vault.",
      evolution: "Kosten: 0,00 € Zusatzkosten (im bestehenden Freshservice-Tarif enthalten)."
    },
    ORCHESTRATOR: {
      category: "Steuerung & Guardrails • 100 % Azure PaaS / Serverless",
      title: "Serverless Orchestrator, Spracherkennung & Kollisionsschutz",
      what: "Deterministische Steuerungsschicht zwischen Freshservice und den KI-Agenten in der Data Zone EU. Erkennt die Sprache des Tickets (Deutsch, Englisch und weitere Sprachen), verhindert Überschneidungen mit Technikern und bereinigt personenbezogene Daten.",
      tools: "Azure Functions (Python 3.11, Consumption Plan – 100 % PaaS) • Azure Key Vault • Azure Table Storage",
      where: "Azure Portal → Ressourcengruppe rg-servicedesk-ai-prod → Function App (Data Zone EU)",
      how: [
        "Mehrsprachige Verarbeitung: Erkennt automatisch Deutsch, Englisch und weitere Unternehmenssprachen im Ticket und antwortet in der jeweiligen Sprache.",
        "Pre- & Post-Flight-Kollisionsschutz: Bricht sofort ab, sobald ein menschlicher Techniker das Ticket öffnet oder übernimmt.",
        "Deterministischer PII-Sanitizer entfernt Namen, E-Mails, IPs und Hostnamen vor externen Fehlercode-Suchen."
      ],
      blocked: [
        "Kein Shell-/Exec-Zugriff auf Betriebssysteme.",
        "Keine Klartext-Ticketinhalte in System-Logs."
      ],
      security: "Passwortlose Authentifizierung zwischen allen Azure-Diensten per System-Assigned Managed Identity (Data Zone EU).",
      evolution: "Kosten: 0,00 € Laufzeitgebühr (1 Mio. Calls gratis vs. 45–90 €/Monat für eine IaaS-VM)."
    },
    AGENT_1: {
      category: "KI-Agent 1 • Prio-Bot (Data Zone EU • gpt-4.1-mini)",
      title: "Agent 1: Prio-Bot (Bestehende Matrix) & Pflichtfeld-Check",
      what: "Klassifiziert Tickets nur dann nach Priorität, wenn im Ticket oder Prozess eine Priorität angefragt bzw. erforderlich ist, und wendet dabei automatisch die bereits bestehende Prioritäts-Matrix an. In Phase 1 schreibt er seine Einstufung zunächst als interne Notiz zur Überprüfung – danach arbeitet er vollautomatisiert.",
      tools: "Azure AI Foundry (Data Zone Standard EU) • Modell: gpt-4.1-mini • Bestehende Prio-Matrix",
      where: "Azure AI Foundry Portal (Data Zone EU) → Agent servicedesk-agent-1-triage",
      how: [
        "Bedingte Prio-Klassifizierung: Bewertet die Priorität nur bei Prio-Anfrage/Bedarf anhand der hinterlegten Unternehmens-Matrix (Auswirkung × Dringlichkeit).",
        "Phase 1 (Testphase): Schreibt den Prio-Vorschlag und die Matrix-Begründung zuerst als interne Notiz (Private Note) zur Prüfung durch den IT-Mitarbeiter.",
        "Phase 2 (Nach Freigabe): Setzt Priorität, Kategorie und Fachgruppen-Routing vollautomatisch; prüft zusätzlich bei PC-Problemen die Computernummer in der CMDB."
      ],
      blocked: [
        "Keine eigenmächtige Änderung der Priorität in Phase 1 ohne interne Prüf-Notiz.",
        "Prompt-Injection-Schutz durch XML-Kapselung (<ticket_content>) und Azure Prompt Shields."
      ],
      security: "Bereits durch bestehenden Microsoft Tenant-AVV abgedeckt; Data Zone EU ohne Modell-Training.",
      evolution: "Kosten: ca. 1,60 € / Monat bei 1.000 Tickets."
    },
    AGENT_2: {
      category: "KI-Agent 2 • Wissens- & Lösungs-Agent (Data Zone EU • gpt-4.1)",
      title: "Agent 2: Mehrsprachiger Wissens- & Lösungs-Agent (DE / EN + Weitere)",
      what: "Durchsucht auf Deutsch, Englisch und weiteren Sprachen die interne Knowledge Base, neue Lösungsartikel, gelöste Tickets und das SharePoint-Wiki, recherchiert unbekannte Fehlercodes anonymisiert per Bing Grounding und schreibt Zusammenfassung sowie Antwortentwurf als interne Notiz.",
      tools: "Azure AI Foundry (Data Zone Standard EU) • Modell: gpt-4.1 • Azure AI Search • Bing Grounding",
      where: "Azure AI Foundry Portal (Data Zone EU) → Agent servicedesk-agent-2-knowledge",
      how: [
        "Nutzt die kontinuierlich wachsende Wissensbasis (inkl. der von Agent 3 erstellten Endanwender-KB-Artikel).",
        "Versteht Tickets auf Deutsch, Englisch und weiteren Sprachen und liefert den Antwortentwurf passend in der Sprache des Meldenden.",
        "Speichert das Ergebnis in der Testphase hart codiert mit „private: true“ als interne Notiz."
      ],
      blocked: [
        "Human-in-the-Loop in Phase 1: Keine direkten Kundenantworten.",
        "Strikte PII-Bereinigung vor jeder externen Bing-Suche."
      ],
      security: "Tenant-AVV konform (Data Zone EU, Zero Data Retention).",
      evolution: "Kosten: ca. 6,20 € / Monat bei 1.000 Tickets."
    },
    VECTOR_STORE: {
      category: "Wissensbasis • Azure AI Search (Data Zone EU)",
      title: "Ganzheitlicher Wissens-Index (KB, Lösungsartikel, Tickets, Wiki & Infos)",
      what: "Zentrales, mehrsprachiges Langzeitgedächtnis für alle Agenten: Bündelt die bestehende Knowledge Base, neue Lösungsartikel, neu gelöste Tickets, SharePoint / IT-Wiki sowie weitere Fachinformationen.",
      tools: "Azure AI Search (Data Zone EU) • text-embedding-3-small (Mehrsprachige Vektoren)",
      where: "Azure Portal → Azure AI Search (Data Zone EU) → Index it-servicedesk-kb",
      how: [
        "Verbindet alle relevanten Wissensquellen: Freshservice Knowledge Base, neue Lösungsartikel, neu gelöste Tickets, SharePoint / IT-Wiki und weitere freigegebene Infos.",
        "Wächst automatisch mit jedem von Agent 3 erstellten und freigegebenen Artikel – dadurch profitieren alle anderen Agenten sofort vom neuen Wissen."
      ],
      blocked: ["Kein öffentlicher Internet-Zugriff auf den Suchindex."],
      security: "Datenhaltung ausschließlich in der Data Zone EU; Zugriff per Managed Identity.",
      evolution: "Kosten: ca. 1,35 € / Monat."
    },
    BING_GROUNDING: {
      category: "Externe Recherche • Bing Grounding",
      title: "Anonymisierte Web-Recherche (Grounding with Bing Search)",
      what: "Recherchiert unbekannte Fehlercodes in offiziellen Hersteller-Dokumentationen, nachdem alle personenbezogenen Daten entfernt wurden.",
      tools: "Azure AI Foundry Connected Resource: Grounding with Bing Search • PII-Sanitizer",
      where: "Azure AI Foundry → Management Center → Connected Resources",
      how: [
        "Wird nur ausgelöst, wenn intern kein Treffer (Score < 0,78) vorliegt.",
        "Übergibt maximal 120 Zeichen bereinigten Fehlercode-Text."
      ],
      blocked: ["Strikte PII-Ausgangssperre (keine Namen, IPs, Hostnamen oder Firmennamen)."],
      security: "Nach außen gelangen ausschließlich neutrale Fehlercodes.",
      evolution: "Kosten: ca. 1,80 € / Monat bei 1.000 Tickets."
    },
    AGENT_3: {
      category: "KI-Agent 3 • Endanwender-Doku & Wöchentlicher Aktualitäts-Audit",
      title: "Agent 3: Endanwender-KB-Erstellung (Draft) & Wöchentlicher Aktualitäts-Check",
      what: "Erkennt wiederkehrende, häufig auftretende Probleme, formuliert daraus verständliche neue Knowledge-Base-Artikel für Endanwender als Entwurf (Draft) zur IT-Prüfung/Genehmigung und erweitert so das Wissen für alle anderen Agenten. Prüft zudem wöchentlich alle Artikel auf abgelaufene sowie nicht abgelaufene, aber inhaltlich veraltete Lösungen und mailt den Erstellern.",
      tools: "Azure AI Foundry (gpt-4.1 & gpt-4.1-mini) • Freshservice Solutions API • Microsoft Graph Mail",
      where: "Azure Functions (frequent_issue_kb_builder & weekly_kb_audit)",
      how: [
        "Häufige Probleme dokumentieren: Erkennt wiederkehrende Ticket-Muster, erstellt daraus neue Endanwender-KB-Artikel (DE/EN) und speichert sie als Entwurf (Draft, status: 1). Der IT-Mitarbeiter prüft den Entwurf und sendet ihn zur Genehmigung.",
        "Wissens-Multiplikator: Freigegebene Artikel fließen sofort in den Wissens-Index zurück und machen alle anderen Agenten schlauer.",
        "Wöchentlicher Aktualitäts-Check: Prüft jede Woche sowohl formal abgelaufene Lösungen als auch noch nicht abgelaufene, aber inhaltlich veraltete Artikel (z. B. Widerspruch zu neuen Ticket-Lösungen) und benachrichtigt die jeweiligen Ersteller automatisch per E-Mail."
      ],
      blocked: [
        "Keine Direktveröffentlichung von Endanwender-Artikeln ohne Prüfung und Genehmigung durch den IT-Mitarbeiter."
      ],
      security: "Vollständige DSGVO-Anonymisierung vor Erstellung des Artikel-Entwurfs.",
      evolution: "Kosten: ca. 2,40 € / Monat (Microsoft Graph Mail = 0,00 €)."
    },
    LIFECYCLE_AGENT: {
      category: "KI-Agent 4 • Hardware Lifecycle Management Agent",
      title: "Hardware Lifecycle Management Agent (Leasing, Zero-Touch & Ausgabe)",
      what: "Steuert den gesamten Hardware- und Leasing-Lebenszyklus eigenständig: Erkennt fällige Leasing-Austausche laut Asset-Datenbank (oder IT-Trigger), plant den Austausch direkt mit dem Mitarbeiter, stößt die automatische Vorkonfiguration/Installation & Zuweisung an – sodass der Mitarbeiter das Gerät nur einschalten und wenige Klicks ausführen muss.",
      tools: "Azure AI Foundry • Freshservice Asset-CMDB • Microsoft Intune / Windows Autopilot • Microsoft Graph / Bookings",
      where: "Azure Functions (hardware_lifecycle_orchestrator) & Microsoft Intune / Freshservice CMDB",
      how: [
        "Proaktiver Leasing-Austausch: Prüft täglich die Leasing-Enddaten in der Datenbank (oder reagiert auf IT-Freigabe) und eröffnet automatisch den Austausch-Workflow.",
        "Mitarbeiter-Terminplanung: Informiert den Endanwender frühzeitig, klärt Modell/Zubehör und stimmt den Austauschtermin ab.",
        "Zero-Touch Vorkonfiguration & Zuweisung: Registriert und weist das neue Gerät in Intune / Autopilot dem Benutzer zu, sodass der Mitarbeiter es bei Erhalt nur einschalten und wenige Klicks durchführen muss.",
        "Überwachung & Rücklauf: Kontrolliert nach Übergabe die Rückgabe und Löschung (Wipe) des Altgeräts."
      ],
      blocked: [
        "Physischer Versand und endgültiger Wipe des Altgeräts erfolgen erst nach definierter Workflow-Bestätigung."
      ],
      security: "Vollständig integriert in Entra ID, Intune Compliance und Tenant-AVV (Data Zone EU).",
      evolution: "Kosten: ca. 1,50 € – 3,00 € / Monat (Intune & Graph API in M365 enthalten)."
    },
    NIGHTLY_SYNC: {
      category: "Hintergrund-Pipeline • Ganzheitlicher Wissens-Sync",
      title: "Automatisierter Wissens-Sync (KB, Lösungsartikel, Tickets, Wiki & Infos)",
      what: "Synchronisiert vollautomatisch alle angebundenen Wissensquellen in den Vector Store: bestehende Knowledge Base, neue Lösungsartikel, neu gelöste Tickets, SharePoint / IT-Wiki sowie weitere freigegebene Unternehmens-Infos.",
      tools: "Azure Timer & Event Trigger • Freshservice API • Microsoft Graph API • EU-Embeddings",
      where: "Azure Functions → knowledge_sync_pipeline (Data Zone EU)",
      how: [
        "Angebundene Quellen: 1. Freshservice Knowledge Base, 2. Neue Lösungsartikel (inkl. der durch Agent 3 genehmigten Endanwender-Artikel), 3. Neu gelöste Tickets, 4. SharePoint / IT-Wiki, 5. Weitere fachliche Dokumentationen.",
        "Bereinigt neue Inhalte vorab von personenbezogenen Daten und aktualisiert den mehrsprachigen Vektor-Index (DE / EN / weitere Sprachen)."
      ],
      blocked: ["Reine Leserechte auf SharePoint-Wikis und Quellsysteme."],
      security: "Passwortloser Zugriff per Managed Identity in der Data Zone EU.",
      evolution: "Kosten: < 0,15 € / Monat."
    },
    VOICE_HOTLINE: {
      category: "Ausbaustufe 2 • Multi-Language Voice & TTS",
      title: "Multi-Language Hotline-Agent (Deutsch, Englisch & weitere Sprachen)",
      what: "24/7-Telefonannahme in natürlicher Sprache auf Deutsch, Englisch und weiteren Sprachen mit automatischer Spracherkennung, Echtzeit-Wissensabgleich aus dem Vector Store und direkter Ticket-Anlage.",
      tools: "Azure Communication Services (SIP) • Azure AI Speech (Multi-Language STT & Neural TTS in Data Zone EU)",
      where: "Azure Portal → Communication Services & Speech Services (Data Zone EU)",
      how: [
        "Automatische Spracherkennung (DE / EN / weitere Sprachen) direkt zu Gesprächsbeginn.",
        "Beantwortet bekannte Endanwender-Fragen sofort per Sprachausgabe oder legt ein vorqualifiziertes Ticket an."
      ],
      blocked: ["Keine dauerhafte Speicherung von Sprachmitschnitten."],
      security: "100 % Data Zone EU Verarbeitung unter Tenant-AVV.",
      evolution: "Kosten: ca. 201,50 € / Monat bei 750 Anrufen à 4 Min. (0,00 € bei 0 Anrufen)."
    }
  };

  const SERVICEDESK_EDGES = {
    E1: {
      label: "1. Test-Queue Trigger: KI-Test-Queue → Orchestrator",
      category: "Verbindung 1 • Kontrollierter Pilot-Einstieg",
      title: "Übergabe aus der isolierten KI-Test-Queue (Schrittweiser Ausbau)",
      what: "In der Testphase werden ausschließlich Tickets aus der eigenen KI-Test-Queue an den Orchestrator übergeben. Danach erfolgt die schrittweise Freischaltung weiterer Queues.",
      tools: "Freshservice Workflow Automator → Azure Functions",
      where: "Freshservice Admin → Workflow Automator",
      how: ["Isolierte Test-Queue schützt den restlichen Betrieb; Kollisionsschutz prüft sofort auf menschliche Bearbeitung."],
      blocked: ["Tickets außerhalb der KI-Test-Queue werden im Pilot nicht angefasst."],
      security: "TLS 1.3 & Function Key.",
      evolution: "Kosten: 0,00 €."
    },
    E2: {
      label: "2. Prio-Bot & Matrix: Orchestrator ↔ Agent 1 (Prio-Bot)",
      category: "Verbindung 2 • Bedingte Priorisierung nach Matrix",
      title: "Prio-Klassifizierung nach bestehender Matrix (Phase 1: Notiz → Phase 2: Auto)",
      what: "Prüft Prioritäten nur bei Prio-Anfrage/Bedarf anhand der bestehenden Matrix – in Phase 1 als interne Prüf-Notiz, danach vollautomatisiert.",
      tools: "Azure AI Foundry (gpt-4.1-mini, Data Zone EU)",
      where: "Azure Functions ↔ Azure AI Foundry",
      how: ["Nutzt hinterlegte Prioritäts-Matrix; schreibt in Phase 1 nur eine interne Notiz zur Überprüfung."],
      blocked: ["Keine blinde Prioritätsänderung ohne Prio-Anfrage."],
      security: "Tenant-AVV Data Zone EU.",
      evolution: "Kosten: ca. 1,60 € / Monat."
    },
    E3: {
      label: "3. Lösungs-Analyse: Orchestrator ↔ Agent 2 (DE / EN + Weitere)",
      category: "Verbindung 3 • Mehrsprachige Ticket-Analyse",
      title: "Mehrsprachige Wissens- & Lösungs-Synthese",
      what: "Verarbeitet Tickets auf Deutsch, Englisch und weiteren Sprachen und erstellt strukturierte interne Notizen.",
      tools: "Azure AI Foundry (gpt-4.1, Data Zone EU)",
      where: "Azure Functions ↔ Azure AI Foundry",
      how: ["Erkennt Ticketsprache automatisch und liefert Lösungsschritte plus Antwortentwurf in der passenden Sprache."],
      blocked: ["Nur interne Notizen (private: true) in der Testphase."],
      security: "Tenant-AVV Data Zone EU.",
      evolution: "Kosten: ca. 6,20 € / Monat."
    },
    E4: {
      label: "4. Wissensabfrage: Agent 2 ↔ Ganzheitlicher Vector Store",
      category: "Verbindung 4 • Semantische RAG-Suche",
      title: "Suche in KB, Lösungsartikeln, gelösten Tickets, Wiki & Infos",
      what: "Durchsucht alle angebundenen Wissensquellen (inkl. der durch Agent 3 neu erstellten Endanwender-Artikel).",
      tools: "Azure AI Search (Data Zone EU)",
      where: "Azure AI Foundry ↔ Azure AI Search",
      how: ["Mehrsprachiges Hybrid-Retrieval (DE / EN / weitere Sprachen)."],
      blocked: ["Kein Zugriff auf nicht freigegebene Abteilungsdaten."],
      security: "Managed Identity Auth.",
      evolution: "Kosten: ca. 1,35 € / Monat."
    },
    E5: {
      label: "5. Fehlercode-Suche: Agent 2 ↔ Bing Grounding",
      category: "Verbindung 5 • Anonymisierte Suche",
      title: "DSGVO-bereinigte Fehlercode-Recherche",
      what: "Sucht bei internem Score < 0,78 nach offiziellen Hersteller-Lösungen.",
      tools: "PII-Sanitizer → Grounding with Bing Search",
      where: "Azure Functions → Azure AI Foundry",
      how: ["Entfernt vorab alle Namen, IPs und Hostnamen."],
      blocked: ["Kein Aufruf ohne vorherige PII-Anonymisierung."],
      security: "Strikt anonymisierte Suchanfrage.",
      evolution: "Kosten: ca. 1,80 € / Monat."
    },
    E6: {
      label: "6. Ergebnis: Agent 2 → Freshservice Private Note",
      category: "Verbindung 6 • Human-in-the-Loop",
      title: "Speichern als interne Notiz in der Test-Queue",
      what: "Schreibt Lösungsentwurf und Prio-Matrix-Vorschlag mit private: true ins Ticket.",
      tools: "Freshservice Notes API v2",
      where: "Azure Functions → Freshservice",
      how: ["Post-Flight-Kollisionscheck unmittelbar vor dem Schreiben."],
      blocked: ["Öffentliche Antworten (private: false) sind im Pilot blockiert."],
      security: "100 % menschliche Endkontrolle.",
      evolution: "Kosten: 0,00 €."
    },
    E7: {
      label: "7. Doku & Audit: Häufige Probleme & Wöchentlicher Check → Agent 3",
      category: "Verbindung 7 • Endanwender-KB & Aktualitäts-Audit",
      title: "KB-Drafts für Endanwender & wöchentliche E-Mail an Ersteller",
      what: "Dokumentiert häufige Probleme als Endanwender-KB-Entwurf (zur IT-Prüfung & Genehmigung) und prüft wöchentlich abgelaufene sowie veraltete Lösungen mit E-Mail an die Ersteller.",
      tools: "Freshservice Solutions API & Microsoft Graph Mail",
      where: "Azure Functions → Freshservice & Exchange Online",
      how: [
        "Speichert neue Endanwender-KB-Artikel als Draft zur Genehmigung durch die IT.",
        "Wöchentlicher Check meldet abgelaufene und veraltete Artikel per E-Mail an den Ersteller."
      ],
      blocked: ["Keine Veröffentlichung ohne IT-Prüfung und Genehmigung."],
      security: "Vollständige PII-Entfernung.",
      evolution: "Kosten: ca. 2,40 € / Monat."
    },
    E8: {
      label: "8. Wissens-Sync: KB, Lösungsartikel, Tickets, Wiki & Infos → Vector Store",
      category: "Verbindung 8 • Kontinuierliche Wissenserweiterung",
      title: "Sync aller Wissensquellen (Erweitert das Wissen aller Agenten)",
      what: "Synchronisiert Knowledge Base, neue Lösungsartikel, neu gelöste Tickets, SharePoint / IT-Wiki und weitere Infos in den Vector Store.",
      tools: "Freshservice API, Microsoft Graph API & EU-Embeddings",
      where: "Azure Functions → Azure AI Search",
      how: ["Sorgt dafür, dass neue Artikel von Agent 3 und gelöste Tickets sofort allen anderen Agenten zur Verfügung stehen."],
      blocked: ["Reine Leserechte auf Quellsysteme."],
      security: "Managed Identity Auth (Data Zone EU).",
      evolution: "Kosten: < 0,15 € / Monat."
    },
    E9: {
      label: "9. Hardware Lifecycle: CMDB / IT → Lifecycle Agent → Intune & User",
      category: "Verbindung 9 • Automatisierter Gerätetausch",
      title: "Leasing-Austausch, Mitarbeiter-Terminplanung & Zero-Touch-Setup",
      what: "Regelt Leasing-Austausche nach Datenbank/IT, plant Termine mit Mitarbeitern und weist vorkonfigurierte Geräte (Einschalten + wenige Klicks) zu.",
      tools: "Freshservice CMDB • Microsoft Intune / Autopilot • Microsoft Graph",
      where: "Azure Functions ↔ Intune & Freshservice CMDB",
      how: ["End-to-End-Orchestrierung von Leasing-Fälligkeit bis zur Zero-Touch-Bereitstellung."],
      blocked: ["Wipe des Altgeräts erst nach Rückgabe-Bestätigung."],
      security: "Entra ID & Intune Compliance.",
      evolution: "Kosten: ca. 1,50 € – 3,00 € / Monat."
    },
    E10: {
      label: "10. Multi-Language Hotline: Telefonie (DE/EN/+) ↔ Agent 2 & Vector Store",
      category: "Verbindung 10 • Mehrsprachiger Sprachkanal (Stufe 2)",
      title: "Multi-Language Voice- & TTS-Hotline in der Data Zone EU",
      what: "Verbindet eingehende Telefonanrufe auf Deutsch, Englisch und weiteren Sprachen in Echtzeit mit der Wissensbasis.",
      tools: "Azure Communication Services & Azure Speech Services (Data Zone EU)",
      where: "Azure Portal (Data Zone EU)",
      how: ["Automatische Spracherkennung und natürliche Sprachausgabe (DE / EN / weitere Sprachen)."],
      blocked: ["Keine Aufzeichnung von Gesprächsmitschnitten."],
      security: "Data Zone EU unter Tenant-AVV.",
      evolution: "Kosten: sekundengenau nach Gesprächsdauer."
    }
  };

  // =========================================================================
  // 2. SPEZIFIKATIONEN FÜR ANSICHT 2 (ARCHITEKTEN-BLUEPRINT & SYSTEMLANDSCHAFT)
  // =========================================================================
  const ARCHITECT_NODES = {
    A_ENDPOINTS: {
      category: "Schicht 1 • Frontends & Nutzerzugang (Ohne teure Seat-Abos)",
      title: "Mitarbeiter- & Engineering/DEV-Frontends (Hybrid-Zugang)",
      what: "Stellt allen Mitarbeitern, Fachabteilungen und Software-Entwicklern einen einheitlichen Zugang zur Unternehmens-KI bereit – ohne teure Pro-Kopf-Monatslizenzen (M365 Copilot Premium oder GitHub Copilot) für die gesamte Belegschaft.",
      tools: "M365 Copilot Chat (Basis – 0 €) • Open WebUI (Entra ID SSO + Desktop-App/PWA) • MS Teams • VS Code (Continue / Cline für DEV)",
      where: "Microsoft Entra ID (Enterprise Apps / SSO), Intune (App-Verteilung) & internes Hosting (Azure Container App / VM)",
      how: [
        "Office-Mitarbeiter nutzen Copilot Basis (0 €) + das interne Open WebUI Portal (per Entra ID SSO & Desktop-App/PWA) für Dokumenten-Zusammenfassungen und Abteilungs-Agenten.",
        "Engineering / DEV verbinden VS Code (Continue/Cline) direkt mit ihrem isolierten EU-Azure-Endpunkt – dadurch fallen teure GitHub-Copilot-Lizenzen komplett weg.",
        "Copilot Premium (~28,10 €) bleibt gezielt auf ca. 5–10 % Power-User (PL/AL) für Live-Teams-Meeting-Protokolle beschränkt."
      ],
      blocked: [
        "Unkontrollierte Pay-as-you-go Copilot-Studio-Credits für unlizenzierte Benutzer sind deaktiviert.",
        "Keine Schatten-IT durch private externe KI-Accounts."
      ],
      security: "Single Sign-On (SSO) mit MFA über Microsoft Entra ID; keine lokalen Passwörter.",
      evolution: "Kosten: Open WebUI Hosting ca. 35 €/Monat; spart bei 250 Nutzern & 25 Entwicklern über 7.000 €/Monat gegenüber Seat-Abos."
    },
    A_SOURCE_SYS: {
      category: "Schicht 1b • Operative Quell- & Zielsysteme",
      title: "Unternehmenssysteme & Wissensquellen (ITSM, Intune, Wiki, ERP)",
      what: "Liefert die operativen Ereignisse (KI-Test-Queue, Ticket-Abschluss, Leasing-Datenbank) und alle Wissensquellen (KB, Lösungsartikel, gelöste Tickets, SharePoint / IT-Wiki & weitere Infos).",
      tools: "Freshservice (Test-Queue, CMDB, KB) • Microsoft Intune / Autopilot • SharePoint Online & Exchange (Microsoft Graph)",
      where: "Freshservice Admin, Microsoft Intune Admin Center & M365 Admin Center",
      how: [
        "Die KI ersetzt keine Fachsysteme, sondern dockt über standardisierte REST-APIs und Webhooks als intelligente Assistenzschicht an.",
        "Alle Wissensquellen (KB, neue Artikel, gelöste Tickets, SharePoint-Wiki und weitere Infos) werden zentral synchronisiert."
      ],
      blocked: [
        "Kein direkter unkontrollierter Schreibzugriff auf produktive Fachdatenbanken."
      ],
      security: "Alle Schnittstellen nutzen TLS 1.3 und minimale Dienstprinzipal-Rechte (Least Privilege).",
      evolution: "Kosten: 0,00 € Zusatzkosten auf den bestehenden Unternehmenssystemen."
    },
    A_ENTRA_GOV: {
      category: "Schicht 2 • Governance, Identity & Security (Grundbasis)",
      title: "Microsoft Entra ID, Key Vault & API-Governance",
      what: "Das verbindliche Sicherheitsfundament für die gesamte Plattform. Regelt passwortlose Dienst-Identitäten, hardwareverschlüsselte Geheimnisse, Netzwerkisolierung und Rate-Limits.",
      tools: "Microsoft Entra ID (RBAC & Managed Identities) • Azure Key Vault • Azure API Management (APIM) / Quotas",
      where: "Azure Portal → Entra ID, Azure Key Vault & Ressourcengruppen-IAM",
      how: [
        "Zero-Trust-Prinzip: System-Assigned Managed Identities authentifizieren Functions, AI Search, Key Vault und AI Foundry passwortlos.",
        "Sicherheitsgruppen (SG-AI-Servicedesk, SG-AI-Engineering-DEV, SG-AI-HR) trennen Zugriffe strikt nach Abteilung."
      ],
      blocked: [
        "Kein Zugriff auf fremde Projekte oder Wissens-Indizes außerhalb der eigenen Entra-ID-Gruppe.",
        "Harte TPM-Rate-Limits (15.000 Tokens/Min.) verhindern Endlosschleifen."
      ],
      security: "100 % integriert in bestehende Microsoft-Security- und Conditional-Access-Richtlinien.",
      evolution: "Kosten: Key Vault & RBAC ca. 0,15 € – 1,00 € / Monat."
    },
    A_FINOPS: {
      category: "Schicht 2b • FinOps & Audit-Monitoring (Grundbasis)",
      title: "Microsoft Cost Management, Budget-Stopp & Audit-Log",
      what: "Überwacht jeden ausgegebenen Cent und jedes verarbeitete Token pro Projekt, Abteilung und Agent in Echtzeit und greift bei Budget-Schwellenwerten automatisch ein.",
      tools: "Microsoft Cost Management + Billing • Azure Table Storage • Azure Monitor / Application Insights",
      where: "Azure Portal → Kostenverwaltung + Abrechnung → Budgets & Action Groups",
      how: [
        "Jeder Agent schreibt Token-Verbrauch, Modelltyp und Kostenstelle (Tag) in Azure Table Storage.",
        "Mehrstufige Budget-Alerts (65 %, 90 %, 100 %) benachrichtigen Admins oder deaktivieren Deployments automatisch."
      ],
      blocked: ["Keine unbegrenzten Kostenexplosionen: Budget-Deckel greifen vollautomatisch."],
      security: "Audit-Logs enthalten ausschließlich technische Metadaten (Ticket-ID, Tokens, Kosten) – keine Klartexte.",
      evolution: "Kosten: ca. 0,50 € – 2,00 € / Monat."
    },
    A_ORCH_PAAS: {
      category: "Schicht 3 • Serverless Orchestrierung & Guardrails (100 % PaaS)",
      title: "Event-Driven Orchestrator, PII-Filter & Kollisionsschutz",
      what: "Die deterministische Ausführungslogik zwischen Quellsystemen und KI-Modellen. Steuert Test-Queue-Filter, Kollisionsschutz, mehrsprachige Pipelines und PII-Anonymisierung.",
      tools: "Azure Functions (Python 3.11, Consumption Plan) • Azure Logic Apps • PII-Sanitizer • Pre-/Post-Flight-Lock",
      where: "Azure Portal → Ressourcengruppen der jeweiligen Fachbereiche",
      how: [
        "100 % PaaS/Serverless statt VM: Kein OS-Patching, keine Docker-Wartung, 1 Mio. Aufrufe/Monat gratis.",
        "Erzwingt harte Business-Regeln (Test-Queue-Isolation, Phase-1-Notizmodus bei Prio-Bot, Draft-Pflicht bei Agent 3)."
      ],
      blocked: [
        "Kein Shell-/Exec-Zugriff auf Server oder Betriebssysteme.",
        "Keine Umgehung des PII-Filters vor externen Web-Recherchen."
      ],
      security: "Ausführung in isolierten Azure-Sandboxen in der Data Zone EU.",
      evolution: "Kosten: 0,00 € – 3,00 € / Monat (1 Mio. Calls dauerhaft kostenlos)."
    },
    A_FOUNDRY_HUB: {
      category: "Schicht 3b • KI-Kernplattform (Ausschließlich Data Zone EU)",
      title: "Azure AI Foundry Hub, EU-Modelle & Ganzheitlicher Vektor-Speicher",
      what: "Zentrales KI-Rechenwerk des Unternehmens ausschließlich in der Data Zone EU. Stellt mehrsprachige Sprachmodelle (DE / EN / weitere Sprachen), Vektorsuche, Prompt-Schutzfilter und Multi-Language-Sprachdienste bereit.",
      tools: "Azure AI Foundry (Data Zone Standard EU) • gpt-4.1-mini & gpt-4.1 • text-embedding-3-small • Azure AI Search • Azure Prompt Shields",
      where: "Azure AI Foundry Portal (Data Zone EU) & Azure AI Search",
      how: [
        "Zwingend als Data Zone Standard (EU) konfiguriert – keine Daten verlassen die EU, vollständig durch den bestehenden Microsoft Tenant-AVV abgedeckt.",
        "Mehrsprachige Modell- und Speech-Unterstützung (Deutsch, Englisch und weitere Sprachen) für Tickets, Wissenssuche und Multi-Language-Hotline."
      ],
      blocked: [
        "Kein globales Routing (Global Standard ist untersagt; ausschließlich Data Zone EU erlaubt).",
        "Kein Modell-Training mit Unternehmensdaten; Zero Data Retention aktiv."
      ],
      security: "Rechtlich durch bestehenden Microsoft Enterprise Tenant-AVV abgedeckt.",
      evolution: "Kosten: Nach realem Token-Verbrauch (~10 € Servicedesk + ~2,60 €/Entwickler)."
    },
    A_PROJ_SD: {
      category: "Schicht 4 • Isoliertes Projekt 1 (IT-Servicedesk & Lifecycle)",
      title: "Projekt-Container: IT-Servicedesk Bot & Hardware Lifecycle",
      what: "Abgeschottetes Foundry-Projekt für den IT-Support mit Test-Queue-Start, Prio-Bot (bestehende Matrix), Wissens-Agent (DE/EN/+), Doku-Agent 3 (Endanwender-KB-Drafts & wöchentlicher Aktualitäts-Check), Hardware Lifecycle Management Agent sowie Multi-Language-Hotline.",
      tools: "Azure AI Foundry Projekt (proj-it-servicedesk) • Ganzheitlicher Vector Store • Intune/Autopilot • Multi-Language Speech",
      where: "Azure AI Foundry → Projekt proj-it-servicedesk",
      how: [
        "Start in eigener Test-Queue, danach schrittweise Ausweitung.",
        "Prio-Bot nutzt bestehende Matrix (Phase 1 als interne Notiz, danach vollautomatisch).",
        "Hardware Lifecycle Agent steuert Leasing-Austausch, Mitarbeiter-Terminplanung und Zero-Touch-Vorkonfiguration."
      ],
      blocked: ["Kein Zugriff auf Engineering/DEV-Code oder HR-Dokumente."],
      security: "Zugriff ausschließlich für SG-AI-Servicedesk und die Servicedesk-Managed-Identity.",
      evolution: "Kosten: ca. 9 € – 18 € / Monat in Stufe 1 (ca. 140 € – 290 € / Monat inkl. Multi-Language-Hotline)."
    },
    A_PROJ_ENG: {
      category: "Schicht 4 • Isoliertes Projekt 2 (Engineering / DEV)",
      title: "Projekt-Container: Engineering / DEV Assistent (Ersetzt GitHub-Lizenzen)",
      what: "Streng isoliertes Foundry-Projekt für Software-Entwicklung & Engineering in der Data Zone EU (unter dem bestehenden Microsoft Tenant-AVV). Entwickler docken VS Code (Continue / Cline) direkt an – dadurch fallen teure GitHub-Copilot-Lizenzen weg.",
      tools: "Azure AI Foundry Projekt (proj-engineering-dev) • Eigener Code-Vector-Store • VS Code (Continue / Cline)",
      where: "Azure AI Foundry → Projekt proj-engineering-dev (Selected Networks / Private Endpoint)",
      how: [
        "Läuft vollständig in der Data Zone EU unter dem bestehenden Tenant-AVV – mit deaktivierter Websuche zum Schutz von Quellcode-IP.",
        "Ersetzt pro-Kopf-GitHub-Copilot-Lizenzen durch centgenaue Token-Abrechnung (~2,60 € statt ~18,50 € pro Entwickler/Monat)."
      ],
      blocked: [
        "Bing Grounding / Websuche ist für Engineering/DEV-Agenten komplett deaktiviert (kein Code verlässt den Tenant).",
        "Kein Zugriff aus dem IT-Servicedesk oder anderen Fachabteilungen."
      ],
      security: "Entra ID RBAC (nur SG-AI-Engineering-DEV), Tenant-AVV, Zero Data Retention, Private Endpoint.",
      evolution: "Kosten: ca. 2,60 € pro Entwickler/Monat (spart ~15,90 € je Entwickler gegenüber GitHub-Abos)."
    },
    A_PROJ_DEPTS: {
      category: "Schicht 4 • Isolierte Projekte 3..N (Beliebige Fachabteilungen)",
      title: "Skalierbare Blaupause: HR, Einkauf/ERP, Produktion & Self-Service",
      what: "Zeigt, wie auf derselben Grundbasis beliebig viele weitere Abteilungs-Agenten hinzugefügt werden – jeweils mit eigenen Agenten, separater Orchestrierung und strikt getrenntem Wissensspeicher.",
      tools: "Isolierte Foundry-Projekte (proj-hr, proj-einkauf, proj-produktion) • Open WebUI Workspaces • Copilot Agent Builder",
      where: "Azure AI Foundry & Open WebUI Workspace",
      how: [
        "Standardisierte Blaupause: Neues Foundry-Projekt anlegen → eigenen Vektor-Index erstellen → Entra-ID-Gruppe berechtigen → Agenten-Prompt & Schema deployen.",
        "Fachbereiche können in Open WebUI oder Copilot Basis zusätzlich eigene Dokumenten-Assistenten zusammenstellen."
      ],
      blocked: [
        "Strikte Datentrennung: HR-Richtlinien, Einkaufspreise und Produktionsdaten sind technisch gegeneinander abgeriegelt."
      ],
      security: "Mandantentrennung per Entra ID RBAC und separaten Azure AI Search Indizes.",
      evolution: "Kosten: ca. 5 € – 25 € / Monat je zusätzlichem Abteilungs-Agenten (rein verbrauchsabhängig)."
    }
  };

  const ARCHITECT_EDGES = {
    AE1: {
      label: "1. Nutzer-Login & Chat: Frontends → Entra ID SSO",
      category: "Verbindung 1 • Authentifizierung & Zugang",
      title: "Passwortloser Unternehmens-Login (Single Sign-On & MFA)",
      what: "Mitarbeiter und Engineering/DEV-Entwickler melden sich in Open WebUI, Copilot Basis, Teams oder VS Code mit ihrem regulären Microsoft-Geschäftskonto an.",
      tools: "Microsoft Entra ID (OAuth2 / OpenID Connect) • Conditional Access",
      where: "Azure Portal → Entra ID → Unternehmensanwendungen",
      how: ["Keine separaten Benutzerkonten; beim Austritt eines Mitarbeiters erlischt der KI-Zugang automatisch."],
      blocked: ["Keine Anmeldung ohne Firmen-Account und MFA."],
      security: "Volle Integration in bestehende Conditional-Access-Richtlinien.",
      evolution: "Kosten: 0,00 € (im bestehenden Entra ID / M365 enthalten)."
    },
    AE2: {
      label: "2. API-Governance: Frontends → Entra ID / APIM Quotas",
      category: "Verbindung 2 • Rate-Limits & Kostenkontrolle",
      title: "Steuerung von Token-Kontingenten & Abteilungs-Rechten",
      what: "Prüft vor jeder KI-Anfrage die Gruppenzugehörigkeit (RBAC) und begrenzt die maximale Token-Menge pro Nutzer und Minute.",
      tools: "Entra ID RBAC • Azure API Management / Foundry Quotas",
      where: "Azure Portal → IAM & Azure AI Foundry Quotas",
      how: ["Verhindert, dass ein einzelnes Skript oder ein Power-User das Monatsbudget einer Abteilung aufbraucht."],
      blocked: ["Unberechtigte Zugriffe auf fremde Abteilungs-Endpunkte werden mit HTTP 403 blockiert."],
      security: "Rollenbasierte Zugriffskontrolle (Least Privilege).",
      evolution: "Kosten: 0,00 € – 5,00 € / Monat."
    },
    AE3: {
      label: "3. Quellsystem-Events & Wissens-Sync: Freshservice / Intune / Wiki → Orchestrator",
      category: "Verbindung 3 • Webhooks, Intune & Wissensquellen",
      title: "Ereignisgesteuerte Übergabe & Synchronisation aller Wissensquellen",
      what: "Übergibt Tickets aus der KI-Test-Queue, Leasing-Fälligkeiten aus der CMDB sowie alle Wissensquellen (KB, Lösungsartikel, gelöste Tickets, SharePoint / IT-Wiki & weitere Infos) an die Orchestrierung.",
      tools: "Freshservice Webhooks • Microsoft Graph API • Intune / Autopilot",
      where: "Freshservice Automator & Azure Functions",
      how: ["Event-driven statt Dauer-Polling spart 99 % Rechenzeit; kontinuierlicher Sync erweitert das Wissen für alle Agenten."],
      blocked: ["Nur signierte HTTPS-Webhooks mit gültigem Function-Key erlaubt."],
      security: "TLS 1.3 & Managed Identity.",
      evolution: "Kosten: 0,00 €."
    },
    AE4: {
      label: "4. Secret-Abruf: Orchestrator → Azure Key Vault",
      category: "Verbindung 4 • Zero-Trust Schlüsselverwaltung",
      title: "Passwortloser Abruf externer API-Schlüssel zur Laufzeit",
      what: "Der Orchestrator holt sich zur Laufzeit den Freshservice- oder ERP-API-Key aus dem Key Vault, ohne dass ein Schlüssel im Code liegt.",
      tools: "Azure Key Vault • System-Assigned Managed Identity",
      where: "Azure Portal → Key Vault → Zugriffsrichtlinien / RBAC",
      how: ["Ermöglicht zentrale Key-Rotation ohne Code-Deployment."],
      blocked: ["Kein Export von Schlüsseln durch unautorisierte Benutzer."],
      security: "Hardware-Sicherheitsmodule (HSM) in Azure.",
      evolution: "Kosten: < 0,10 € / Monat."
    },
    AE5: {
      label: "5. FinOps-Telemetrie: Orchestrator & Foundry → Cost Management",
      category: "Verbindung 5 • Echtzeit-Kosten- & Audit-Tracking",
      title: "Erfassung von Token-Verbrauch, Latenz & Budget-Schwellen",
      what: "Protokolliert jeden KI-Aufruf mit Kostenstellen-Tag in Azure Table Storage und meldet Verbräuche an Microsoft Cost Management.",
      tools: "Azure Table Storage • Application Insights • Microsoft Cost Management",
      where: "Azure Portal → Cost Management & Storage Account",
      how: ["Jede Abteilung sieht exakt ihre eigenen KI-Verbrauchskosten."],
      blocked: ["Keine Speicherung von Ticket- oder Code-Klartexten im Audit-Log."],
      security: "DSGVO-konformes Metadaten-Logging.",
      evolution: "Kosten: ca. 0,50 € – 2,00 € / Monat."
    },
    AE6: {
      label: "6. KI-Inferenz & RAG: Orchestrator ↔ Azure AI Foundry (Data Zone EU)",
      category: "Verbindung 6 • EU-Modellaufruf & Vektorsuche",
      title: "Verarbeitung durch mehrsprachige EU-GPT-Modelle & Prompt Shields",
      what: "Sendet vorverarbeitete Anfragen (DE / EN / weitere Sprachen) an gpt-4.1-mini / gpt-4.1 in der Data Zone EU und ruft relevante Vektor-Chunks ab.",
      tools: "Azure AI Foundry (Data Zone Standard EU) • Azure AI Search • Prompt Shields",
      where: "Azure AI Foundry (Data Zone EU)",
      how: ["Smart-Routing kombiniert höchste Intelligenz (gpt-4.1) mit minimalen Kosten (gpt-4.1-mini)."],
      blocked: ["Kein globales Routing außerhalb der EU; kein Training mit Firmendaten."],
      security: "Durch bestehenden Microsoft Tenant-AVV abgedeckt.",
      evolution: "Kosten: Reiner Token-Verbrauch (~10 € Servicedesk + ~2,60 €/Entwickler)."
    },
    AE7: {
      label: "7. Projekt-Isolation: Foundry Hub → IT-Servicedesk & Lifecycle Container",
      category: "Verbindung 7 • Domäne IT-Support & Hardware Lifecycle",
      title: "Anbindung der Servicedesk-Agenten, Lifecycle-Automation & Multi-Language Hotline",
      what: "Kapselt Test-Queue-Agenten, Prio-Bot, Endanwender-Doku-Agent 3, Hardware Lifecycle Agent und Multi-Language-Hotline im eigenen Projekt.",
      tools: "Azure AI Foundry Projekt proj-it-servicedesk",
      where: "Azure AI Foundry Portal (Data Zone EU)",
      how: ["Saubere Trennung zwischen IT-Support-Wissen und anderen Abteilungen."],
      blocked: ["Kein Lesezugriff auf Engineering/DEV- oder HR-Indizes."],
      security: "RBAC-Isolierung auf Projektebene.",
      evolution: "Kosten: ca. 9 € – 18 € / Monat (Stufe 1)."
    },
    AE8: {
      label: "8. IP-Schutz-Kanal: Foundry Hub → Engineering / DEV Container",
      category: "Verbindung 8 • Domäne Engineering & Software-Entwicklung",
      title: "Isolierter DEV-Assistent ohne Web-Abfluss (Ersetzt GitHub-Lizenzen)",
      what: "Verbindet VS Code (Continue/Cline) mit dem abgeschotteten Engineering/DEV-Projekt in der Data Zone EU.",
      tools: "Azure AI Foundry Projekt proj-engineering-dev • Private Endpoint",
      where: "Azure AI Foundry Portal & VS Code",
      how: ["Nutzt geprüften Tenant-AVV in der Data Zone EU, während Bing Grounding komplett deaktiviert bleibt; ersetzt GitHub-Copilot-Seats."],
      blocked: ["Websuche (Bing Grounding) ist hart deaktiviert – kein Quellcode verlässt den Tenant."],
      security: "Strikte Mandantentrennung per RBAC.",
      evolution: "Kosten: ca. 2,60 € pro Entwickler/Monat."
    },
    AE9: {
      label: "9. Skalierungs-Schnittstelle: Foundry Hub → Weitere Fachabteilungen",
      category: "Verbindung 9 • Domänen HR, Einkauf, Produktion (3..N)",
      title: "Beliebiges Andocken neuer Abteilungs-Agenten",
      what: "Bindet weitere Fachbereiche (HR, Einkauf/ERP, Facility, Qualität) über eigene isolierte Projekt-Container an.",
      tools: "Isolierte Foundry-Projekte • Open WebUI Workspaces • Copilot Agent Builder",
      where: "Azure AI Foundry & Open WebUI",
      how: ["Einmal aufgebaute Grundbasis trägt beliebig viele weitere Fach-Agenten ohne neue Infrastruktur."],
      blocked: ["Strikte Datentrennung zwischen allen Abteilungen."],
      security: "Eigene Vektor-Indizes und Entra-ID-Gruppen je Fachbereich.",
      evolution: "Kosten: ca. 5 € – 25 € / Monat je zusätzlichem Abteilungs-Agenten."
    }
  };

  // =========================================================================
  // 3. KOSTENPOSITIONEN FÜR ANSICHT 1 (IT-SERVICEDESK)
  // =========================================================================
  const COST_ITEM_DETAILS = {
    COST_FS: {
      category: "Kostenposition • Freshservice ITSM & Intune",
      title: "Freshservice KI-Test-Queue, REST API, CMDB & Intune-Integration",
      what: "Nutzung der bestehenden Freshservice- und M365/Intune-Plattform für KI-Test-Queue, Prio-Matrix, CMDB-Abfragen, Endanwender-KB-Entwürfe und Hardware-Lifecycle-Zuweisung.",
      tools: "Freshservice REST API v2 • KI-Test-Queue • Asset-CMDB • Microsoft Intune / Autopilot",
      where: "Freshservice Admin & Microsoft Intune Admin Center",
      how: ["0,00 € Zusatzkosten: Im bestehenden Freshservice- und M365-Tarif enthalten."],
      blocked: ["Keine Buchung kostenpflichtiger Pro-Seat-KI-Add-ons."],
      security: "Tenant-AVV & TLS 1.3.",
      evolution: "0,00 € Zusatzkosten."
    },
    COST_AGENT1: {
      category: "Kostenposition • Data Zone EU (gpt-4.1-mini)",
      title: "Agent 1: Prio-Bot (Bestehende Matrix) & Pflichtfeld-Check",
      what: "Verbrauchskosten für die bedingte Prio-Klassifizierung nach bestehender Matrix (Phase 1 als interne Notiz, danach vollautomatisch) in der Data Zone EU.",
      tools: "Azure AI Foundry • gpt-4.1-mini (Data Zone Standard EU)",
      where: "Azure AI Foundry → Deployments",
      how: ["EU-Preis ca. 0,41 € / 1M Input-Tokens – ca. 1,60 € bei 1.000 Tickets/Monat."],
      blocked: ["Gedeckelt durch 15.000 TPM Rate-Limit."],
      security: "Microsoft Tenant-AVV Data Zone EU.",
      evolution: "Skaliert linear (~1,60 € je 1.000 Tickets)."
    },
    COST_AGENT2: {
      category: "Kostenposition • Data Zone EU (gpt-4.1)",
      title: "Agent 2: Mehrsprachige Wissens-Synthese (DE / EN + Weitere)",
      what: "Verbrauchskosten für das Analyse-Modell gpt-4.1 (Data Zone EU) inklusive automatischer Spracherkennung.",
      tools: "Azure AI Foundry • gpt-4.1 (Data Zone Standard EU)",
      where: "Azure AI Foundry → Deployments",
      how: ["Inkl. 75 % Prompt-Caching-Rabatt ca. 6,20 € bei 1.000 Tickets/Monat."],
      blocked: ["Schreibt in der Testphase ausschließlich interne Notizen (private: true)."],
      security: "Tenant-AVV Data Zone EU & Zero Data Retention.",
      evolution: "Skaliert linear (~6,20 € je 1.000 Tickets)."
    },
    COST_AGENT3: {
      category: "Kostenposition • Data Zone EU + Microsoft Graph",
      title: "Agent 3: Endanwender-KB-Drafts & Wöchentlicher Aktualitäts-Check",
      what: "Token-Kosten für die Dokumentation häufiger Probleme als Endanwender-KB-Entwurf (zur IT-Genehmigung) sowie wöchentliche Prüfungen abgelaufener und veralteter Lösungen inkl. E-Mail an Ersteller.",
      tools: "Azure AI Foundry (gpt-4.1 & gpt-4.1-mini) • Microsoft Graph Mail",
      where: "Azure AI Foundry & Exchange Online",
      how: ["Ca. 2,40 € bei 1.000 Tickets/Monat; Graph Mail an Ersteller ist in M365 enthalten (0,00 €)."],
      blocked: ["Speicherung nur als Draft bis zur Genehmigung durch den IT-Mitarbeiter."],
      security: "DSGVO-Anonymisierung vor Draft-Anlage.",
      evolution: "Ca. 2,40 € / Monat."
    },
    COST_COMPLIANCE_BING: {
      category: "Kostenposition • Compliance, Bing Grounding & Security",
      title: "Anonymisiertes Bing Grounding, Key Vault & Audit-Log",
      what: "Kosten für externe Fehlercode-Recherchen, Key Vault und Table Storage.",
      tools: "Grounding with Bing Search • Azure Key Vault • Azure Table Storage",
      where: "Azure Portal → Ressourcengruppe rg-servicedesk-ai-prod",
      how: ["Ca. 1,80 € für Bing Grounding (~20–25 % Quote) + ca. 0,15 € Key Vault & Table Storage."],
      blocked: ["Kein Bing-Aufruf bei internem Score ≥ 0,78."],
      security: "PII-Filter vor jeder externen Suche.",
      evolution: "Ca. 1,95 € / Monat."
    },
    COST_INFRA_RAG: {
      category: "Kostenposition • 100 % Azure PaaS / Serverless Runtime",
      title: "Ganzheitlicher Vector Store (KB, Artikel, Tickets, Wiki, Infos) & Functions",
      what: "Betriebskosten für den mehrsprachigen Vector Store, Embeddings und serverlose Laufzeit (ohne VMs).",
      tools: "Azure AI Search • text-embedding-3-small • Azure Functions (Consumption)",
      where: "Azure Portal (Data Zone EU)",
      how: ["Azure Functions: 1 Mio. Calls gratis (0,00 €); Vector Store & Wissens-Sync ca. 1,35 €/Monat."],
      blocked: ["0 % IaaS-VMs (spart 45–90 €/Monat gegenüber dauerhafter VM)."],
      security: "Managed Identity Auth (Data Zone EU).",
      evolution: "Ca. 1,35 € / Monat."
    },
    COST_VOICE_SPEECH: {
      category: "Kostenposition • Ausbaustufe 2 (Multi-Language Voice & TTS)",
      title: "Azure AI Speech Services (DE / EN + Weitere Sprachen STT & Neural TTS)",
      what: "Mehrsprachige Echtzeit-Spracherkennung und Sprachausgabe in der Data Zone EU.",
      tools: "Azure AI Speech Services (Data Zone EU)",
      where: "Azure Portal → Azure AI Speech",
      how: ["Ca. 82,50 € / Monat bei 750 Anrufen à 4 Min. (50 Gesprächsstunden)."],
      blocked: ["0,00 € Grundgebühr bei 0 Anrufen."],
      security: "Flüchtige EU-Verarbeitung ohne Aufzeichnung.",
      evolution: "Sekundengenaue Abrechnung."
    },
    COST_VOICE_SIP: {
      category: "Kostenposition • Ausbaustufe 2 (Telefonie)",
      title: "Azure Communication Services (SIP-Trunk & Minuten)",
      what: "Telefonie-Anbindung an die Unternehmens-TK-Anlage.",
      tools: "Azure Communication Services",
      where: "Azure Portal → Communication Services",
      how: ["Ca. 68,00 € / Monat bei 3.000 Gesprächsminuten (750 Calls à 4 Min.)."],
      blocked: ["Keine festen Callcenter-Sitzplatzlizenzen."],
      security: "SRTP / TLS Verschlüsselung.",
      evolution: "Skaliert nach Gesprächsminuten."
    },
    COST_VOICE_LLM: {
      category: "Kostenposition • Ausbaustufe 2 (Multi-Language Dialog-KI)",
      title: "Echtzeit-Dialog-KI für Multi-Language-Hotline",
      what: "LLM-Tokenverbrauch während aktiver mehrsprachiger Telefongespräche.",
      tools: "Azure AI Foundry (gpt-4.1-mini & gpt-4.1, Data Zone EU)",
      where: "Azure AI Foundry (Data Zone EU)",
      how: ["Ca. 51,00 € / Monat bei 750 Anrufen."],
      blocked: ["Automatische Übergabe an Techniker bei komplexen Fällen."],
      security: "Tenant-AVV Data Zone EU.",
      evolution: "Skaliert nach Anrufvolumen."
    }
  };

  // =========================================================================
  // 4. MERMAID DIAGRAMM-DEFINITIONEN (ANSICHT 1 & ANSICHT 2)
  // =========================================================================
  const MERMAID_SERVICEDESK = `
flowchart LR
    subgraph EXT["1. Eingangs- & Quellsysteme (Testphase & Betrieb)"]
        direction TB
        FS_QUEUE["<b>Freshservice KI-Test-Queue &amp; CMDB</b><br/>Testphase: Eigene Queue → Schrittweise mehr<br/><i>Freshservice REST API v2 &amp; Asset-CMDB</i>"]
        VOICE_HOTLINE["<b>Ausbaustufe 2: Multi-Language Hotline</b><br/>DE / EN / weitere Sprachen (24/7 Voice &amp; TTS)<br/><i>Azure Comm. Services + Speech (Data Zone EU)</i>"]
        NIGHTLY_SYNC["<b>Ganzheitlicher Wissens-Sync</b><br/>KB, neue Lösungsartikel, gelöste Tickets,<br/>SharePoint / IT-Wiki &amp; weitere Infos"]
    end

    subgraph CORE["2. Steuerung, Sprachen & Guardrails (100 % Azure PaaS)"]
        direction TB
        ORCHESTRATOR["<b>Serverless Orchestrator &amp; Kollisionsschutz</b><br/>Spracherkennung (DE/EN/+) • PII-Filter • Audit-Log<br/><i>Azure Functions (Python 3.11) + Key Vault + Table Storage</i>"]
    end

    subgraph AGENTS["3. Spezialisierte KI-Agenten (Azure AI Foundry • Data Zone EU)"]
        direction TB
        AGENT_1["<b>Agent 1: Prio-Bot (Bestehende Matrix)</b><br/>Prio nur bei Anfrage • Phase 1: Interne Notiz,<br/>danach vollautomatisch • CMDB-Check"]
        AGENT_2["<b>Agent 2: Wissens- &amp; Lösungs-Agent</b><br/>Mehrsprachige Analyse (DE/EN/+) • Private Note<br/><i>Modell: gpt-4.1 (Data Zone EU)</i>"]
        AGENT_3["<b>Agent 3: Endanwender-Doku &amp; Audit</b><br/>Häufige Probleme → KB-Draft (IT-Genehmigung)<br/>Wöchentl. Check (abgelaufen &amp; veraltet) → Mail"]
        LIFECYCLE_AGENT["<b>Agent 4: Hardware Lifecycle Agent</b><br/>Leasing-Tausch (DB/IT) • Mitarbeiter-Terminplanung<br/>Zero-Touch Setup (Einschalten + wenige Klicks)"]
    end

    subgraph KNOWLEDGE["4. Wachsendes Wissen & Externe Suche"]
        direction TB
        VECTOR_STORE[("<b>Ganzheitlicher Wissens-Index (RAG)</b><br/>KB, Lösungsartikel, Tickets, Wiki &amp; Infos<br/><i>Erweitert Wissen aller Agenten (Data Zone EU)</i>")]
        BING_GROUNDING["<b>Anonymisierte Web-Recherche</b><br/>Nur neutrale Fehlercodes (PII-gefiltert)<br/><i>Grounding with Bing Search</i>"]
    end

    FS_QUEUE -->|"1. Test-Queue Trigger"| ORCHESTRATOR
    ORCHESTRATOR <-->|"2. Prio-Bot & Matrix"| AGENT_1
    ORCHESTRATOR <-->|"3. Lösungs-Analyse"| AGENT_2
    AGENT_2 <-->|"4. Wissensabfrage"| VECTOR_STORE
    AGENT_2 <-->|"5. Fehlercode-Suche"| BING_GROUNDING
    ORCHESTRATOR -->|"6. Nur Private Note"| FS_QUEUE
    FS_QUEUE -->|"7. Häufige Probleme / Audit"| AGENT_3
    AGENT_3 -->|"7b. KB-Draft & Ersteller-Mail"| FS_QUEUE
    NIGHTLY_SYNC -->|"8. Wissens-Sync"| VECTOR_STORE
    FS_QUEUE <-->|"9. Leasing & Zero-Touch"| LIFECYCLE_AGENT
    VOICE_HOTLINE <-->|"10. Multi-Language Stream"| AGENT_2

    classDef fsStyle fill:#f0f6ff,stroke:#0f62fe,stroke-width:1.8px,color:#0f172a;
    classDef azStyle fill:#f0f9ff,stroke:#0284c7,stroke-width:1.8px,color:#0f172a;
    classDef secStyle fill:#f0fdf4,stroke:#0d6832,stroke-width:1.8px,color:#0f172a;
    classDef voiceStyle fill:#f5f3ff,stroke:#5b21b6,stroke-width:1.8px,stroke-dasharray: 5 4,color:#0f172a;

    class FS_QUEUE,ORCHESTRATOR fsStyle;
    class AGENT_1,AGENT_2,AGENT_3,LIFECYCLE_AGENT azStyle;
    class VECTOR_STORE,BING_GROUNDING,NIGHTLY_SYNC secStyle;
    class VOICE_HOTLINE voiceStyle;
  `;

  function buildArchitectMermaid(direction) {
    return `
flowchart ${direction}
    subgraph S1["SCHICHT 1: NUTZERZUGANG & UNTERNEHMENSSYSTEME"]
        direction TB
        A_ENDPOINTS["<b>Mitarbeiter- &amp; DEV-Frontends</b><br/>M365 Copilot Basis (0 €) • Open WebUI (SSO/App)<br/>MS Teams • VS Code DEV (Ohne GitHub-Lizenzen)"]
        A_SOURCE_SYS["<b>Operative Quell- &amp; Wissenssysteme</b><br/>Freshservice (Test-Queue, CMDB, KB) • Intune/Autopilot<br/>SharePoint / IT-Wiki, gelöste Tickets &amp; weitere Infos"]
    end

    subgraph S2["SCHICHT 2: GRUNDBASIS – GOVERNANCE, SECURITY & FINOPS"]
        direction TB
        A_ENTRA_GOV["<b>Identity, RBAC &amp; Tresor (Zero-Trust)</b><br/>Microsoft Entra ID (Managed Identities &amp; Gruppen)<br/>Azure Key Vault • APIM Token-Quotas (15k TPM)"]
        A_FINOPS["<b>FinOps-Kontrolle &amp; Audit-Logging</b><br/>Microsoft Cost Management (Auto-Budget-Stopp)<br/>Azure Table Storage • Application Insights"]
    end

    subgraph S3["SCHICHT 3: GRUNDBASIS – AZURE AI FOUNDRY & SERVERLESS (DATA ZONE EU)"]
        direction TB
        A_ORCH_PAAS["<b>Serverless Orchestrierung (100 % PaaS)</b><br/>Azure Functions &amp; Logic Apps (Consumption Plan)<br/>Spracherkennung (DE/EN/+) • PII-Filter • Lock"]
        A_FOUNDRY_HUB["<b>Azure AI Foundry Hub (Ausschließlich Data Zone EU)</b><br/>gpt-4.1-mini &amp; gpt-4.1 (Data Zone Standard EU)<br/>Azure AI Search (RAG) • Prompt Shields • Tenant-AVV"]
    end

    subgraph S4["SCHICHT 4: STUFENWEISE ERWEITERUNG (ISOLIERTE PROJEKT-CONTAINER)"]
        direction TB
        A_PROJ_SD["<b>Projekt 1: IT-Servicedesk &amp; Hardware Lifecycle</b><br/>Test-Queue • Prio-Bot (Matrix) • Doku-Agent 3<br/>Hardware Lifecycle Agent • Multi-Language Hotline"]
        A_PROJ_ENG["<b>Projekt 2: Engineering / DEV (Ohne GitHub-Abos)</b><br/>Isoliertes Projekt (Data Zone EU) + VS Code DEV<br/><i>Websuche AUS (IP-Schutz) • Eigener Vektor-Index</i>"]
        A_PROJ_DEPTS["<b>Projekte 3..N: Beliebige Fachabteilungen</b><br/>HR • Einkauf/ERP • Produktion • Qualitätswesen<br/><i>Jeweils eigene Agenten, Orchestrierung &amp; RBAC-Index</i>"]
    end

    A_ENDPOINTS -->|"1. Entra ID SSO"| A_ENTRA_GOV
    A_ENTRA_GOV -->|"2. RBAC &amp; Quotas"| A_FOUNDRY_HUB
    A_SOURCE_SYS -->|"3. Webhooks, Intune &amp; Sync"| A_ORCH_PAAS
    A_ORCH_PAAS <-->|"4. Managed Identity Secrets"| A_ENTRA_GOV
    A_ORCH_PAAS -->|"5. Token- &amp; Audit-Logs"| A_FINOPS
    A_ORCH_PAAS <-->|"6. Smart-Routing &amp; RAG"| A_FOUNDRY_HUB
    A_FOUNDRY_HUB <-->|"7. RBAC-Container IT"| A_PROJ_SD
    A_FOUNDRY_HUB <-->|"8. RBAC-Container DEV"| A_PROJ_ENG
    A_FOUNDRY_HUB <-->|"9. Modulare Skalierung 3..N"| A_PROJ_DEPTS

    classDef z1 fill:#eff6ff,stroke:#0f62fe,stroke-width:1.8px,color:#0f172a;
    classDef z2 fill:#f0fdf4,stroke:#0d6832,stroke-width:1.8px,color:#0f172a;
    classDef z3 fill:#f0f9ff,stroke:#0284c7,stroke-width:1.8px,color:#0f172a;
    classDef z4 fill:#f5f3ff,stroke:#5b21b6,stroke-width:1.8px,color:#0f172a;

    class A_ENDPOINTS,A_SOURCE_SYS z1;
    class A_ENTRA_GOV,A_FINOPS z2;
    class A_ORCH_PAAS,A_FOUNDRY_HUB z3;
    class A_PROJ_SD,A_PROJ_ENG,A_PROJ_DEPTS z4;
    `;
  }

  // =========================================================================
  // 5. KARTEN-STEUERUNG (PAN, ZOOM, VOLLBILD & TOUCH FÜR BEIDE ANSICHTEN)
  // =========================================================================
  function createInteractiveMap(config) {
    let scale = config.initialScale || 0.88;
    let panX = 16;
    let panY = 16;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let movedDistance = 0;

    const frame = document.getElementById(config.frameId);
    const viewport = document.getElementById(config.viewportId);
    const canvas = document.getElementById(config.canvasId);
    const zoomLabel = document.getElementById(config.zoomLabelId);
    const fsBtn = document.getElementById(config.fullscreenBtnId);

    function applyTransform() {
      if (!canvas) return;
      canvas.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
      if (zoomLabel) zoomLabel.textContent = `${Math.round(scale * 100)} %`;
    }

    function setZoom(newScale, cx, cy) {
      const clamped = Math.min(2.2, Math.max(0.4, newScale));
      if (viewport && typeof cx === "number" && typeof cy === "number") {
        const ratio = clamped / scale;
        panX = cx - (cx - panX) * ratio;
        panY = cy - (cy - panY) * ratio;
      }
      scale = clamped;
      applyTransform();
    }

    function toggleFullscreen() {
      if (!frame) return;
      const entering = !frame.classList.contains("is-fullscreen");
      if (entering) {
        frame.classList.add("is-fullscreen");
        document.body.style.overflow = "hidden";
        if (fsBtn) fsBtn.textContent = "✕ Vollbild beenden";
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        frame.classList.remove("is-fullscreen");
        document.body.style.overflow = "";
        if (fsBtn) fsBtn.textContent = "⛶ Vollbild";
        if (document.exitFullscreen && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    }

    if (viewport && canvas) {
      applyTransform();

      viewport.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        isDragging = true;
        movedDistance = 0;
        dragStartX = e.clientX - panX;
        dragStartY = e.clientY - panY;
      });

      window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        const nx = e.clientX - dragStartX;
        const ny = e.clientY - dragStartY;
        movedDistance += Math.abs(nx - panX) + Math.abs(ny - panY);
        panX = nx;
        panY = ny;
        applyTransform();
      });

      window.addEventListener("mouseup", () => {
        isDragging = false;
      });

      viewport.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches.length === 1) {
            isDragging = true;
            movedDistance = 0;
            dragStartX = e.touches[0].clientX - panX;
            dragStartY = e.touches[0].clientY - panY;
          }
        },
        { passive: true }
      );

      viewport.addEventListener(
        "touchmove",
        (e) => {
          if (isDragging && e.touches.length === 1) {
            const nx = e.touches[0].clientX - dragStartX;
            const ny = e.touches[0].clientY - dragStartY;
            movedDistance += Math.abs(nx - panX) + Math.abs(ny - panY);
            panX = nx;
            panY = ny;
            applyTransform();
          }
        },
        { passive: true }
      );

      viewport.addEventListener("touchend", () => {
        isDragging = false;
      });

      viewport.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          const rect = viewport.getBoundingClientRect();
          setZoom(scale + (e.deltaY < 0 ? 0.1 : -0.1), e.clientX - rect.left, e.clientY - rect.top);
        },
        { passive: false }
      );

      document.getElementById(config.zoomInId).addEventListener("click", () => {
        const r = viewport.getBoundingClientRect();
        setZoom(scale + 0.15, r.width / 2, r.height / 2);
      });

      document.getElementById(config.zoomOutId).addEventListener("click", () => {
        const r = viewport.getBoundingClientRect();
        setZoom(scale - 0.15, r.width / 2, r.height / 2);
      });

      document.getElementById(config.zoomResetId).addEventListener("click", () => {
        scale = config.initialScale || 0.88;
        panX = 16;
        panY = 16;
        applyTransform();
      });

      if (fsBtn) fsBtn.addEventListener("click", toggleFullscreen);
    }

    return {
      getMovedDistance: () => movedDistance,
      resetView: () => {
        scale = config.initialScale || 0.88;
        panX = 16;
        panY = 16;
        applyTransform();
      },
      isFullscreen: () => frame && frame.classList.contains("is-fullscreen"),
      exitFullscreen: () => {
        if (frame && frame.classList.contains("is-fullscreen")) toggleFullscreen();
      }
    };
  }

  // =========================================================================
  // 6. DIAGRAMME RENDERN & KLICK-HANDLER VERKNÜPFEN
  // =========================================================================
  let archDirection = "LR";
  let mapCtrl1 = null;
  let mapCtrl2 = null;

  async function renderDiagram1() {
    const container = document.getElementById("mermaidContainer1");
    if (!container || typeof mermaid === "undefined") return;

    const { svg } = await mermaid.render("svgServicedeskMain", MERMAID_SERVICEDESK);
    container.innerHTML = svg;

    const svgEl = container.querySelector("svg");
    if (!svgEl) return;

    svgEl.querySelectorAll(".node").forEach((nodeEl) => {
      const id = nodeEl.id || "";
      const key = Object.keys(SERVICEDESK_NODES).find(
        (k) => id.includes(`-${k}-`) || id.endsWith(`-${k}`) || id === k
      );
      if (key) {
        nodeEl.addEventListener("click", (e) => {
          if (mapCtrl1 && mapCtrl1.getMovedDistance() > 6) return;
          e.stopPropagation();
          openModal(SERVICEDESK_NODES[key]);
        });
      }
    });

    svgEl.querySelectorAll(".edgeLabel").forEach((labelEl) => {
      const clean = (labelEl.textContent || "").trim();
      const numMatch = clean.match(/^(\d+)\./);
      const eKey = numMatch ? "E" + numMatch[1] : null;

      if (eKey && SERVICEDESK_EDGES[eKey]) {
        labelEl.addEventListener("click", (e) => {
          if (mapCtrl1 && mapCtrl1.getMovedDistance() > 6) return;
          e.stopPropagation();
          openModal(SERVICEDESK_EDGES[eKey]);
        });
      }
    });
  }

  async function renderDiagram2() {
    const container = document.getElementById("mermaidContainer2");
    if (!container || typeof mermaid === "undefined") return;

    const renderId = "svgArchitectMain_" + Date.now();
    const { svg } = await mermaid.render(renderId, buildArchitectMermaid(archDirection));
    container.innerHTML = svg;

    const svgEl = container.querySelector("svg");
    if (!svgEl) return;

    svgEl.querySelectorAll(".node").forEach((nodeEl) => {
      const id = nodeEl.id || "";
      const key = Object.keys(ARCHITECT_NODES).find(
        (k) => id.includes(`-${k}-`) || id.endsWith(`-${k}`) || id === k
      );
      if (key) {
        nodeEl.addEventListener("click", (e) => {
          if (mapCtrl2 && mapCtrl2.getMovedDistance() > 6) return;
          e.stopPropagation();
          openModal(ARCHITECT_NODES[key]);
        });
      }
    });

    svgEl.querySelectorAll(".edgeLabel").forEach((labelEl) => {
      const clean = (labelEl.textContent || "").trim();
      const numMatch = clean.match(/^(\d+)\./);
      const eKey = numMatch ? "AE" + numMatch[1] : null;
      if (eKey && ARCHITECT_EDGES[eKey]) {
        labelEl.addEventListener("click", (e) => {
          if (mapCtrl2 && mapCtrl2.getMovedDistance() > 6) return;
          e.stopPropagation();
          openModal(ARCHITECT_EDGES[eKey]);
        });
      }
    });
  }

  function renderMatrices() {
    const grid1 = document.getElementById("edgeButtonsGrid1");
    if (grid1) {
      grid1.innerHTML = "";
      Object.keys(SERVICEDESK_EDGES).forEach((key) => {
        const item = SERVICEDESK_EDGES[key];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "edge-btn";
        btn.innerHTML = `<span>${item.label}</span><span class="edge-pill">Details →</span>`;
        btn.addEventListener("click", () => openModal(item));
        grid1.appendChild(btn);
      });
    }

    const grid2 = document.getElementById("edgeButtonsGrid2");
    if (grid2) {
      grid2.innerHTML = "";
      Object.keys(ARCHITECT_EDGES).forEach((key) => {
        const item = ARCHITECT_EDGES[key];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "edge-btn";
        btn.innerHTML = `<span>${item.label}</span><span class="edge-pill">Architektur-Spec →</span>`;
        btn.addEventListener("click", () => openModal(item));
        grid2.appendChild(btn);
      });
    }
  }

  // =========================================================================
  // 7. ANSICHTS-UMSCHALTER OBEN (VIEW 1 <-> VIEW 2)
  // =========================================================================
  function setupViewSwitcher() {
    const tab1 = document.getElementById("tabBtnServicedesk");
    const tab2 = document.getElementById("tabBtnArchitect");
    const pane1 = document.getElementById("viewServicedesk");
    const pane2 = document.getElementById("viewArchitect");
    const jumpBtn = document.getElementById("jumpCostBtn");

    function activateView(viewNum) {
      if (viewNum === 1) {
        tab1.classList.add("active");
        tab1.setAttribute("aria-selected", "true");
        tab2.classList.remove("active");
        tab2.setAttribute("aria-selected", "false");
        pane1.hidden = false;
        pane2.hidden = true;
        if (jumpBtn) jumpBtn.href = "#roi-section";
      } else {
        tab2.classList.add("active");
        tab2.setAttribute("aria-selected", "true");
        tab1.classList.remove("active");
        tab1.setAttribute("aria-selected", "false");
        pane2.hidden = false;
        pane1.hidden = true;
        if (jumpBtn) jumpBtn.href = "#archCostBreakdownList";
      }
    }

    tab1.addEventListener("click", () => activateView(1));
    tab2.addEventListener("click", () => activateView(2));

    const dirBtn = document.getElementById("toggleArchLayoutBtn");
    if (dirBtn) {
      dirBtn.addEventListener("click", async () => {
        archDirection = archDirection === "LR" ? "TB" : "LR";
        await renderDiagram2();
        if (mapCtrl2) mapCtrl2.resetView();
      });
    }
  }

  // =========================================================================
  // 8. MODAL-FENSTER (7 STRUKTURIERTE BEREICHE)
  // =========================================================================
  const modal = document.getElementById("infoModal");

  function openModal(data) {
    if (!data || !modal) return;
    document.getElementById("modalCategory").textContent = data.category;
    document.getElementById("modalTitle").textContent = data.title;
    document.getElementById("modalWhat").textContent = data.what;
    document.getElementById("modalTools").textContent = data.tools || "Microsoft Azure & Freshservice";
    document.getElementById("modalWhere").textContent = data.where;
    document.getElementById("modalSecurity").textContent = data.security;
    document.getElementById("modalEvolution").textContent = data.evolution || "";

    const ulHow = document.getElementById("modalHow");
    ulHow.innerHTML = "";
    (data.how || []).forEach((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      ulHow.appendChild(li);
    });

    const ulBlocked = document.getElementById("modalBlocked");
    ulBlocked.innerHTML = "";
    (data.blocked || ["Keine unkontrollierten Schreibaktionen."]).forEach((rule) => {
      const li = document.createElement("li");
      li.textContent = rule;
      ulBlocked.appendChild(li);
    });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    const anyFs = (mapCtrl1 && mapCtrl1.isFullscreen()) || (mapCtrl2 && mapCtrl2.isFullscreen());
    if (!anyFs) document.body.style.overflow = "";
  }

  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) closeModal();
      else {
        if (mapCtrl1) mapCtrl1.exitFullscreen();
        if (mapCtrl2) mapCtrl2.exitFullscreen();
      }
    }
  });

  // =========================================================================
  // 9. FINOPS-RECHNER (ANSICHT 1 & ANSICHT 2)
  // =========================================================================
  function formatEuro(val) {
    return val.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  }

  function createCostButton(title, sub, amountStr, detailObj) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cost-item-btn";
    btn.innerHTML = `
      <div class="cost-item-left">
        <span class="cost-item-title">${title}</span>
        <span class="cost-item-sub">${sub}</span>
      </div>
      <div class="cost-item-right">
        <span class="cost-item-val">${amountStr}</span>
        <span class="cost-info-icon">Details →</span>
      </div>
    `;
    btn.addEventListener("click", () => openModal(detailObj));
    return btn;
  }

  function updateServicedeskROI() {
    const tickets = Number(document.getElementById("ticketSlider").value);
    const calls = Number(document.getElementById("callSlider").value);
    const rate = Number(document.getElementById("rateSlider").value);

    document.getElementById("ticketCountLabel").textContent = `${tickets.toLocaleString("de-DE")} Tickets`;
    document.getElementById("callCountLabel").textContent = `${calls.toLocaleString("de-DE")} Anrufe`;
    document.getElementById("rateLabel").textContent = `${rate} € / Std.`;

    const ft = tickets / 1000;
    const fc = calls / 750;

    const costA1 = 1.60 * ft;
    const costA2 = 6.20 * ft;
    const costA3 = 2.40 * ft;
    const costBingComp = 1.80 * ft + 0.15;
    const costRagInfra = 1.35;
    const totalStage1 = costA1 + costA2 + costA3 + costBingComp + costRagInfra;

    document.getElementById("costStage1Total").innerHTML = `${formatEuro(totalStage1)} <span>/ Monat</span>`;

    const s1 = document.getElementById("breakdownStage1");
    s1.innerHTML = "";
    s1.appendChild(createCostButton("Freshservice KI-Test-Queue, CMDB & Intune", "Im bestehenden Tarif enthalten", "0,00 €", COST_ITEM_DETAILS.COST_FS));
    s1.appendChild(createCostButton("Agent 1: Prio-Bot (Matrix: Phase 1 Notiz → Auto)", "Data Zone EU • gpt-4.1-mini", formatEuro(costA1), COST_ITEM_DETAILS.COST_AGENT1));
    s1.appendChild(createCostButton("Agent 2: Wissen & Lösung (DE / EN + Weitere)", "Data Zone EU • Private Notes", formatEuro(costA2), COST_ITEM_DETAILS.COST_AGENT2));
    s1.appendChild(createCostButton("Agent 3: Endanwender-KB-Drafts & Wöchentl. Audit", "Prüfung/Genehmigung + Mail an Ersteller", formatEuro(costA3), COST_ITEM_DETAILS.COST_AGENT3));
    s1.appendChild(createCostButton("Bing Grounding, Key Vault & Table Storage", "PII-gefiltert & Audit-Log", formatEuro(costBingComp), COST_ITEM_DETAILS.COST_COMPLIANCE_BING));
    s1.appendChild(createCostButton("Ganzheitlicher Vector Store & Serverless Functions", "KB, Artikel, Tickets, Wiki & Infos", formatEuro(costRagInfra), COST_ITEM_DETAILS.COST_INFRA_RAG));

    const costSpeech = 82.50 * fc;
    const costSip = 68.00 * fc;
    const costVoiceLlm = 51.00 * fc;
    const totalStage2 = totalStage1 + costSpeech + costSip + costVoiceLlm;

    document.getElementById("costStage2Total").innerHTML = `${formatEuro(totalStage2)} <span>/ Monat</span>`;

    const s2 = document.getElementById("breakdownStage2");
    s2.innerHTML = "";
    s2.appendChild(createCostButton("Basis-Betrieb Stufe 1 (Ticket-, Doku- & Lifecycle-KI)", `${tickets.toLocaleString("de-DE")} Tickets/Monat`, formatEuro(totalStage1), COST_ITEM_DETAILS.COST_AGENT2));
    s2.appendChild(createCostButton("Multi-Language Speech Services (DE / EN / Weitere)", `${calls.toLocaleString("de-DE")} Hotline-Anrufe`, formatEuro(costSpeech), COST_ITEM_DETAILS.COST_VOICE_SPEECH));
    s2.appendChild(createCostButton("Azure Communication Services (SIP-Telefonie)", "Telefonie-Minutenbasis", formatEuro(costSip), COST_ITEM_DETAILS.COST_VOICE_SIP));
    s2.appendChild(createCostButton("Echtzeit-Dialog-KI Multi-Language-Hotline", "Gesprächsführung & Ticket-Anlage", formatEuro(costVoiceLlm), COST_ITEM_DETAILS.COST_VOICE_LLM));

    const savedHours = (tickets * 5 + calls * 4) / 60;
    const activeCost = calls > 0 ? totalStage2 : totalStage1;
    const netSavings = Math.max(0, savedHours * rate - activeCost);
    const breakEvenTickets = Math.max(1, Math.ceil(totalStage1 / ((5 / 60) * rate)));
    const dailyNet = netSavings / 21;
    const paybackDays = dailyNet > 0 ? Math.max(1, Math.ceil((16 * rate) / dailyNet)) : 0;

    document.getElementById("savedHoursValue").textContent = `${savedHours.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Std. / Mon.`;
    document.getElementById("savedHoursDetail").textContent = calls > 0 ? `Ø 5 Min./Ticket + 4 Min./Call` : `Ø 5 Min. pro Ticket`;
    document.getElementById("netSavingsValue").textContent = `${Math.round(netSavings).toLocaleString("de-DE")} € / Mon.`;
    document.getElementById("breakEvenTicketsValue").textContent = `Ab dem ${breakEvenTickets}. Ticket`;
    document.getElementById("setupPaybackValue").textContent = paybackDays > 0 ? `Nach ca. ${paybackDays} Arbeitstagen` : "Sofort";
  }

  function updateArchitectPlatformROI() {
    const deptAgents = Number(document.getElementById("archDeptAgentsSlider").value);
    const devs = Number(document.getElementById("archDevsSlider").value);
    const portalUsers = Number(document.getElementById("archPortalUsersSlider").value);

    document.getElementById("archDeptAgentsLabel").textContent = `${deptAgents} Agenten`;
    document.getElementById("archDevsLabel").textContent = `${devs} Entwickler`;
    document.getElementById("archPortalUsersLabel").textContent = `${portalUsers} Nutzer`;

    const baseFoundryCost = 4.50;
    const sdCost = 13.50;
    const deptCost = deptAgents * 14.00;
    const engCost = devs * 2.60;
    const portalHosting = portalUsers > 0 ? 35.00 : 0.00;
    const portalTokens = portalUsers * 1.65;

    const totalPlatform = baseFoundryCost + sdCost + deptCost + engCost + portalHosting + portalTokens;
    document.getElementById("archPlatformTotalCost").innerHTML = `${formatEuro(totalPlatform)} <span>/ Monat (Gesamtplattform)</span>`;

    const listEl = document.getElementById("archCostBreakdownList");
    listEl.innerHTML = "";
    listEl.appendChild(createCostButton("1. Grundbasis (Entra ID, Key Vault, Monitoring & FinOps)", "Verbindliches Enterprise-Fundament", formatEuro(baseFoundryCost), ARCHITECT_NODES.A_ENTRA_GOV));
    listEl.appendChild(createCostButton("2. Projekt 1: IT-Servicedesk & Hardware Lifecycle Agent", "Test-Queue, Prio-Matrix, Doku-Agent 3 & Lifecycle", formatEuro(sdCost), ARCHITECT_NODES.A_PROJ_SD));
    listEl.appendChild(createCostButton(`3. Projekt 2: Engineering / DEV (${devs} Entwickler)`, "Data Zone EU • Ersetzt GitHub-Copilot-Abos", formatEuro(engCost), ARCHITECT_NODES.A_PROJ_ENG));
    listEl.appendChild(createCostButton(`4. Projekte 3..N: ${deptAgents} weitere Abteilungs-Agenten`, "HR, Einkauf/ERP, Produktion (RBAC-getrennt)", formatEuro(deptCost), ARCHITECT_NODES.A_PROJ_DEPTS));
    listEl.appendChild(createCostButton(`5. Mitarbeiter-Portal Open WebUI (${portalUsers} Nutzer)`, "Hosting + EU-Tokenverbrauch (Copilot Basis = 0 €)", formatEuro(portalHosting + portalTokens), ARCHITECT_NODES.A_ENDPOINTS));

    const seatCostM365 = portalUsers * 28.10;
    const seatCostGitHub = devs * 18.50;
    const totalSeats = seatCostM365 + seatCostGitHub;
    const netSaved = Math.max(0, totalSeats - totalPlatform);

    document.getElementById("archSavingsTotal").innerHTML = `${formatEuro(netSaved)} <span>/ Monat gespart</span>`;

    const compEl = document.getElementById("archComparisonList");
    compEl.innerHTML = "";
    compEl.appendChild(createCostButton(`Vergleich: ${portalUsers}× M365 Copilot Seat-Abo (28,10 €)`, "Klassische Pro-Kopf-Pauschale ohne Nutzungsmessung", formatEuro(seatCostM365), ARCHITECT_NODES.A_ENDPOINTS));
    compEl.appendChild(createCostButton(`Vergleich: ${devs}× GitHub Copilot Seat-Abo (18,50 €)`, "Entfällt komplett durch Engineering/DEV-Projekt", formatEuro(seatCostGitHub), ARCHITECT_NODES.A_PROJ_ENG));
    compEl.appendChild(createCostButton("Unsere Azure AI Foundry Plattform (Gesamtkosten)", "Ausschließlich Data Zone EU • Tenant-AVV • Pay-as-you-go", formatEuro(totalPlatform), ARCHITECT_NODES.A_FOUNDRY_HUB));
  }

  // =========================================================================
  // 10. INITIALISIERUNG
  // =========================================================================
  document.addEventListener("DOMContentLoaded", async () => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "loose",
      theme: "base",
      themeVariables: {
        fontFamily: '"Segoe UI Variable", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
        fontSize: "14px",
        primaryColor: "#f0f6ff",
        primaryBorderColor: "#0f62fe",
        lineColor: "#64748b",
        clusterBkg: "#ffffff",
        clusterBorder: "#cbd5e1"
      },
      flowchart: {
        useMaxWidth: false,
        htmlLabels: true,
        nodeSpacing: 52,
        rankSpacing: 85,
        curve: "basis"
      }
    });

    mapCtrl1 = createInteractiveMap({
      frameId: "architectureFrame1",
      viewportId: "mapViewport1",
      canvasId: "mapCanvas1",
      zoomLabelId: "zoomLevelLabel1",
      zoomInId: "zoomInBtn1",
      zoomOutId: "zoomOutBtn1",
      zoomResetId: "zoomResetBtn1",
      fullscreenBtnId: "fullscreenBtn1",
      initialScale: 0.88
    });

    mapCtrl2 = createInteractiveMap({
      frameId: "architectureFrame2",
      viewportId: "mapViewport2",
      canvasId: "mapCanvas2",
      zoomLabelId: "zoomLevelLabel2",
      zoomInId: "zoomInBtn2",
      zoomOutId: "zoomOutBtn2",
      zoomResetId: "zoomResetBtn2",
      fullscreenBtnId: "fullscreenBtn2",
      initialScale: 0.85
    });

    setupViewSwitcher();
    renderMatrices();
    await renderDiagram1();
    await renderDiagram2();
    updateServicedeskROI();
    updateArchitectPlatformROI();

    ["ticketSlider", "callSlider", "rateSlider"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateServicedeskROI);
    });

    ["archDeptAgentsSlider", "archDevsSlider", "archPortalUsersSlider"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateArchitectPlatformROI);
    });
  });
})();