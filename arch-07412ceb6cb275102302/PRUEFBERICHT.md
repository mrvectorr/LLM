# Technischer Prüfbericht (PRUEFBERICHT) - Stand 07.12.2026

**Geprüftes Projekt:** IT-Servicedesk Bot & Enterprise AI Blueprint (`index.html`, `app.js`, `style.css`, `vector_chunks.json`, `claude_knowledge_export.md`)  
**Prüfmethodik:** Verifikation gegen offizielle Dokumentation (Microsoft Learn, Azure Pricing, Freshservice API v2, Open WebUI, Continue, EU AI Act) sowie lokale Konsistenz- und JSON/ID-Checks.

---

## Teil 1: Bestätigt aktuell (verifiziert am 07.12.2026)

1. **`DataZoneStandard` als SKU-Name:** Offiziell gültige Deployment-SKU in Microsoft Foundry für Verarbeitung innerhalb der EU Data Boundary (kann neben EU-Mitgliedstaaten auch EFTA-Länder wie Norwegen/Schweiz umfassen).
2. **`text-embedding-3-small` (Version `1`, 1.536 Dimensionen):** Weiterhin GA, geplantes Retirement erst am **09.02.2028**.
3. **Azure AI Search HNSW & Semantic Ranker:** HNSW mit `cosine` ist Standard; Semantic Ranker beinhaltet 1.000 kostenlose Abfragen/Monat ab Tarif `Basic`.
4. **Freshservice REST API v2:**
   - Private Notes: `POST /api/v2/tickets/{id}/notes` mit `"private": true`.
   - Solutions/Articles: `POST /api/v2/solutions/articles` (`folder_id` erforderlich, `status: 1` für Draft).
5. **Microsoft Graph Windows Autopilot Endpoint:** `POST /deviceManagement/windowsAutopilotDeviceIdentities/{id}/assignUserToDevice` ist in **`v1.0`** GA und stabil.
6. **EU AI Act (Digital Omnibus on AI, VO (EU) 2026/1744):**
   - **Art. 4 (AI Literacy):** Angepasst in Kraft (Maßnahmen zur Förderung von KI-Kompetenz).
   - **Art. 50 (Transparenzpflichten / Chatbot-Hinweis):** Seit **02.08.2026** aktiv.
   - **Annex III (Hochrisiko-KI, z. B. HR/Recruiting):** Frist auf **02.12.2027** verschoben.
7. **Technische Konsistenz der Webseite:** Alle 65 Popup-Schlüssel (`SERVICEDESK_*`, `ARCHITECT_*`, `ENTERPRISE_*`, `COST_*`) besitzen vollständige Einträge in `POPUP_TECH_GUIDES`; alle DOM-IDs in `index.html` stimmen mit `app.js` überein; `vector_chunks.json` ist valides JSON (106 semantische Chunks).

---

## Teil 2: Korrigiert (Fehler und veraltete Angaben behoben)

1. **Veraltete Modelle (`gpt-4.1` / `gpt-4.1-mini`):** Beide Modelle sind inzwischen *Deprecated* (Retirement am **14.04.2027**). Auf die aktuellen GA-Nachfolger **`gpt-5.4`** (`2026-03-05`) und **`gpt-5.4-mini`** (`2026-03-17`) umgestellt.
2. **Realistische Infrastruktur-Fixkosten:** Azure AI Search `Basic` (~`70 € / Mon.`) und Open WebUI Produktiv-Hosting inkl. PostgreSQL (~`55 € / Mon.` Schätzung) wurden in alle Rechner und Tabellen aufgenommen. Konservative **40 %-Pilot-Ersparnisquote** als sichtbare Annahme gesetzt.
3. **Freshservice Webhook-Sicherheit:** Statt Fehler-anfälliger Text-Platzhalter im JSON sendet der Webhook nur `{"ticket_id": {{ticket.id_numeric}}}`; die Function lädt Ticketdaten per API.
4. **Azure Functions Plan & Zeitzone:** Von Linux Consumption (`Y1`, ohne VNet-Integration) auf **Flex Consumption** (`Python 3.12+`, VNet-fähig) + Queue-Entkopplung (`HTTP 202`) umgestellt; CRON ausdrücklich als **UTC** markiert (`WEBSITE_TIME_ZONE` auf Linux nicht unterstützt).
5. **Kollisionsschutz-Fehlerbehandlung:** `ResourceModifiedError` und `ResourceNotFoundError` im ETag-Lock ergänzt.
6. **Bing Grounding & Reranker-Skala:** Klar als *außerhalb der Azure-Geo-Grenze / nicht vom Microsoft DPA (AVV) abgedeckt* markiert, im Pilot deaktiviert, auf strengen Fehlercode-Whitelist-Filter umgestellt und `@search.rerankerScore` auf Skala **0–4** (`< 2.0`) korrigiert.
7. **Ressourcen-Isolation:** Klarstellung, dass Private Endpoints und RBAC auf **Ressourcenebene** wirken (getrennte Foundry-Ressourcen für DEV und HR).
8. **Graph & Exchange Berechtigungen verengt:** `Sites.Selected` statt `Sites.Read.All`; Exchange Online **RBAC for Applications** statt veralteter `ApplicationAccessPolicy`; eigene App Registration mit `DeviceManagementServiceConfig.ReadWrite.All` für Intune Autopilot.
9. **Tools (Continue & Open WebUI):** Continue auf `config.yaml` (statt deprecated `config.json`) via APIM/Entra-Gateway umgestellt; Open WebUI auf gepinntes Image + PostgreSQL (`DATABASE_URL`) + Hinweis auf Custom Security Trimming aktualisiert.
10. **Chunking, Prompt-Injection & Barrierefreiheit:** Absatz-/satzbasiertes Chunking eingeführt, `<ticket_content>`-Kapselung auf alle 3 Agenten ausgeweitet, Agent 1 auf `json_schema` (`strict: true`) umgestellt, Mermaid `securityLevel: "strict"` + Tastatursteuerung ergänzt.

---

## Teil 3: Nicht verifizierbar bzw. offene Entscheidungen für den Menschen

### Nicht exakt über API verifizierbar (Schätzwerte in `PRICING_CONFIG` markiert)
1. **Exakte EUR-Endpreise im eigenen Enterprise Agreement:** Die Azure Retail Prices API lieferte bei Mehrfachabfragen HTTP 429; die verwendeten EUR-Preise basieren auf aktuellen Microsoft-USD-Listenpreisen mit geschätztem Umrechnungskurs (`0,92 EUR/USD`) bzw. ~10 % Data-Zone-EU-Aufschlag. **Empfehlung:** Vor Budgetfreigabe einmal im offiziellen *Azure Pricing Calculator* (mit hinterlegtem EA/MCA-Rabatt) nachrechnen.
2. **PSTN/SIP-Minutenpreise bei Azure Communication Services:** Hängen vom jeweiligen Zielnetz (Festnetz/Mobilfunk/Direct Routing SBC) ab (~`68 €` bei 3.000 Min. bleibt als Schätzung markiert).
3. **`text-embedding-3-small` DataZoneStandard-Verfügbarkeit:** Im jeweiligen Ziel-Subscription-Dropdown in `ai.azure.com` direkt prüfen, da Embedding-Modelle teils nur als `GlobalStandard` angeboten werden.

### Offene Entscheidungen (vor Pilotstart festlegen)
Siehe auch die kompakte Entscheidungsliste in der Antwort:
1. **Zielregion in der EU:** `germanywestcentral` (Frankfurt) vs. `swedencentral` (höhere Modell-/Kapazitätsverfügbarkeit) vs. `westeurope` – prüfen, wo `gpt-5.4` & `gpt-5.4-mini` als `DataZoneStandard` in eurer Subscription verfügbar sind.
2. **Functions Hosting-Plan:** **Flex Consumption** (empfohlen: VNet + Python 3.12+) vs. Elastic Premium.
3. **Azure AI Search Tier im Pilot:** Entschieden für **Azure PostgreSQL + `pgvector` (~15 €/Mon.)** statt Azure AI Search Basic (~70 €/Mon.) – trägt Open WebUI und alle Fachabteilungen gemeinsam. (Optional ab >1 Mio. Chunks später auf AI Search erweiterbar.)
4. **Bing Grounding:** Im Pilot komplett deaktiviert lassen (empfohlen wegen DPA-Ausschluss) oder explizit durch Datenschutzbeauftragten freigeben lassen.
5. **Continue / DEV-Authentifizierung:** Internes APIM-Gateway (Entra ID) vs. lokaler LiteLLM-Proxy auf Entwickler-PC.
6. **Betriebsrat & DSFA:** Zeitpunkt für Beteiligung des Betriebsrats, DSFA-Freigabe und Löschfristen für gelöste Tickets im Such-Index festlegen.
