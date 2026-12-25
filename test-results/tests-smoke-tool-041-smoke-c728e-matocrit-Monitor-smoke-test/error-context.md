# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\smoke\tool-041-smoke.test.ts >> Tool 041 Hematocrit Monitor smoke test
- Location: tests\smoke\tool-041-smoke.test.ts:3:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.goto: Test timeout of 30000ms exceeded.
Call log:
  - navigating to "http://localhost:3000/smarttools/medical-monitoring/tool-041-hematocrit-monitor", waiting until "load"

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - navigation [ref=e5]:
        - button "Home" [ref=e6] [cursor=pointer]:
          - generic [ref=e8]:
            - img "Mascot" [ref=e9]
            - img "Mr. X" [ref=e11]
        - generic [ref=e13]:
          - button "Home" [ref=e14] [cursor=pointer]
          - button "Features" [ref=e15] [cursor=pointer]
          - generic [ref=e17]:
            - button "Smart Tools" [ref=e18] [cursor=pointer]
            - button "Toggle dropdown" [ref=e23] [cursor=pointer]
          - generic [ref=e27]:
            - button "Premium" [ref=e28] [cursor=pointer]
            - button "Toggle dropdown" [ref=e33] [cursor=pointer]
          - link "Choose your plan" [ref=e36] [cursor=pointer]:
            - /url: /en/checkout#plans
          - button "Contact Us" [ref=e37] [cursor=pointer]
        - generic [ref=e38]:
          - button "Toggle theme" [ref=e40] [cursor=pointer]
          - button "Switch language — عربي" [ref=e46] [cursor=pointer]:
            - generic [ref=e50]: عربي
          - generic [ref=e51]: Checking
          - button "Switch measurement system — IMP" [ref=e55] [cursor=pointer]:
            - generic [ref=e60]: IMP
          - generic [ref=e61]:
            - button "Login" [ref=e62] [cursor=pointer]
            - button "Create Account" [ref=e63] [cursor=pointer]
      - generic [ref=e66]:
        - button "Macro Calculator" [ref=e67] [cursor=pointer]
        - button "Body Fat Calculator" [ref=e71] [cursor=pointer]
        - button "Interactive Injection Map" [ref=e77] [cursor=pointer]
        - button "Half-Life Simulator" [ref=e86] [cursor=pointer]
        - button "Smart Lab Reference" [ref=e91] [cursor=pointer]
        - button "Genetic Potential Calculator" [ref=e95] [cursor=pointer]
        - button "Cycle Calendar Exporter" [ref=e109] [cursor=pointer]
    - generic [ref=e114]:
      - region "Hematocrit Monitor" [ref=e115]:
        - generic [ref=e116]:
          - heading "Hematocrit Monitor" [level=1] [ref=e117]
          - generic [ref=e118]: "State: Empty"
        - paragraph [ref=e119]: Enter at least two readings with their draw dates, then choose sex, cycle status and weeks remaining.
        - group "Hematocrit readings" [ref=e120]:
          - generic [ref=e122]:
            - generic [ref=e123]:
              - generic [ref=e124]:
                - text: Reading 1 — HCT %
                - spinbutton "Reading 1 — HCT %" [required] [ref=e125]
              - generic [ref=e126]:
                - text: Reading 1 — Draw date
                - textbox "Reading 1 — Draw date" [required] [ref=e127]
              - button "Remove reading 1" [ref=e128] [cursor=pointer]: ✕
            - generic [ref=e129]:
              - generic [ref=e130]:
                - text: Reading 2 — HCT %
                - spinbutton "Reading 2 — HCT %" [required] [ref=e131]
              - generic [ref=e132]:
                - text: Reading 2 — Draw date
                - textbox "Reading 2 — Draw date" [required] [ref=e133]
              - button "Remove reading 2" [ref=e134] [cursor=pointer]: ✕
          - button "+ Add reading" [ref=e135] [cursor=pointer]
        - generic [ref=e136]:
          - generic [ref=e137]:
            - text: Sex
            - combobox "Sex" [required] [ref=e138]:
              - option "Not answered" [selected]
              - option "Male"
              - option "Female"
          - generic [ref=e139]:
            - text: Weeks remaining
            - spinbutton "Weeks remaining" [required] [ref=e140]
          - generic [ref=e141]:
            - text: Currently on cycle
            - combobox "Currently on cycle" [required] [ref=e142]:
              - option "Not answered" [selected]
              - option "Yes"
              - option "No"
        - group "How you feel today (optional)" [ref=e143]:
          - paragraph [ref=e145]: These answers are optional and are never used in the calculation. They help you connect your numbers with how you feel.
          - generic [ref=e146]:
            - generic [ref=e147]:
              - text: Energy level
              - combobox "Energy level" [ref=e148]:
                - option "Not answered" [selected]
                - option "Low"
                - option "Medium"
                - option "High"
            - generic [ref=e149]:
              - text: Fatigue level
              - combobox "Fatigue level" [ref=e150]:
                - option "Not answered" [selected]
                - option "Low"
                - option "Medium"
                - option "High"
            - generic [ref=e151]:
              - text: Mood
              - combobox "Mood" [ref=e152]:
                - option "Not answered" [selected]
                - option "Low"
                - option "Medium"
                - option "High"
        - region "Tool Genius analysis" [ref=e153]:
          - generic [ref=e154]:
            - heading "Genius analysis (12 boxes)" [level=2] [ref=e155]
            - group "Box display mode" [ref=e156]:
              - button "Compact" [ref=e157] [cursor=pointer]
              - button "Full" [pressed] [ref=e158] [cursor=pointer]
          - article [ref=e159]:
            - generic [ref=e160]:
              - heading "1.KPI strip" [level=3] [ref=e161]:
                - generic [ref=e162]: "1."
                - text: KPI strip
              - generic [ref=e163]: engine
            - generic [ref=e164]:
              - generic [ref=e165]:
                - generic [ref=e166]:
                  - generic [ref=e167]: Latest HCT
                  - text: —
                - generic [ref=e168]:
                  - generic [ref=e169]: Band
                  - text: —
                - generic [ref=e170]:
                  - generic [ref=e171]: Trend / 30 days
                  - text: —
                - generic [ref=e172]:
                  - generic [ref=e173]: Projected crossing
                  - text: —
              - paragraph [ref=e174]: A summary of the engine result.
          - article [ref=e175]:
            - generic [ref=e176]:
              - heading "2.Primary result" [level=3] [ref=e177]:
                - generic [ref=e178]: "2."
                - text: Primary result
              - generic [ref=e179]: engine
            - paragraph [ref=e181]: Waiting for input — No result yet.
          - article [ref=e182]:
            - generic [ref=e183]:
              - heading "3.How it is calculated" [level=3] [ref=e184]:
                - generic [ref=e185]: "3."
                - text: How it is calculated
              - generic [ref=e186]: static
            - generic [ref=e187]:
              - generic [ref=e188]:
                - paragraph [ref=e189]: Formula
                - paragraph [ref=e190]: Least-squares trend, in percentage points per 30 days.
                - paragraph [ref=e191]: "Intervention line: male 54.0%, female 48.0%. Lab upper reference: male 50.0%, female 44.5%. The high band starts above the upper reference + 2 percentage points."
                - paragraph [ref=e192]: A linear crossing of the intervention line, reported only within a 180-day horizon.
              - generic [ref=e193]:
                - paragraph [ref=e194]: Inputs used
                - list [ref=e195]:
                  - listitem [ref=e196]: Not entered
                  - listitem [ref=e197]: "Sex: Not answered"
                  - listitem [ref=e198]: "Currently on cycle: Not answered"
                  - listitem [ref=e199]: "Weeks remaining: Not answered"
              - generic [ref=e200]:
                - paragraph [ref=e201]: Assumptions
                - paragraph [ref=e202]: Readings are sorted by draw date and any invalid date is rejected. The trend is linear and can be unreliable when there are few readings.
              - generic [ref=e203]:
                - paragraph [ref=e204]: Uncertainty
                - paragraph [ref=e205]: Confidence is not assessed, data quality is not assessed, and the slope is a statistical estimate.
              - generic [ref=e206]:
                - paragraph [ref=e207]: Donation comparison
                - paragraph [ref=e208]: The latest value is compared with the intervention line minus 1 percentage point.
                - paragraph [ref=e209]: This is not a donation-eligibility decision and does not replace a clinician's assessment.
          - article [ref=e210]:
            - generic [ref=e211]:
              - heading "4.Inputs summary" [level=3] [ref=e212]:
                - generic [ref=e213]: "4."
                - text: Inputs summary
              - generic [ref=e214]: static
            - generic [ref=e215]:
              - paragraph [ref=e216]: Entered readings
              - list [ref=e217]:
                - listitem [ref=e218]: Not entered
              - paragraph [ref=e219]: Entered context
              - list [ref=e220]:
                - listitem [ref=e221]: "Sex: Not answered"
                - listitem [ref=e222]: "Currently on cycle: Not answered"
                - listitem [ref=e223]: "Weeks remaining: Not answered"
              - paragraph [ref=e224]: Display bounds reflect the accepted input window (20–70%) and are not a clinical reference range.
          - article [ref=e225]:
            - generic [ref=e226]:
              - heading "5.What-if" [level=3] [ref=e227]:
                - generic [ref=e228]: "5."
                - text: What-if
              - generic [ref=e229]: engine
            - generic [ref=e230]:
              - paragraph [ref=e231]: Each scenario re-runs the same calculation path with one value changed.
              - list [ref=e232]:
                - listitem [ref=e233]: Latest value +1 percentage pointOutside the input range
                - listitem [ref=e234]: Latest value −1 percentage pointOutside the input range
                - listitem [ref=e235]: Switch sexOutside the input range
                - listitem [ref=e236]: Toggle on-cycleOutside the input range
              - paragraph [ref=e237]: This is a calculation-sensitivity reading, not a medical recommendation.
          - article [ref=e238]:
            - generic [ref=e239]:
              - heading "6.Sensitivity" [level=3] [ref=e240]:
                - generic [ref=e241]: "6."
                - text: Sensitivity
              - generic [ref=e242]: engine
            - generic [ref=e243]:
              - paragraph [ref=e244]: Deterministic one-value probes; nothing shown here comes from outside the engine.
              - list [ref=e245]:
                - listitem [ref=e246]: Latest value +1 percentage pointOutside the input range
                - listitem [ref=e247]: Latest value −1 percentage pointOutside the input range
                - listitem [ref=e248]: Switch sexOutside the input range
                - listitem [ref=e249]: Toggle on-cycleOutside the input range
              - paragraph [ref=e250]: No single input change flips the outcome in this range.
              - paragraph [ref=e251]: This is a calculation-sensitivity reading, not a medical recommendation.
          - article [ref=e252]:
            - generic [ref=e253]:
              - heading "7.Warnings and safety" [level=3] [ref=e254]:
                - generic [ref=e255]: "7."
                - text: Warnings and safety
              - generic [ref=e256]: engine
            - generic [ref=e257]:
              - generic [ref=e258]:
                - paragraph [ref=e259]: Warnings
                - paragraph [ref=e260]: Waiting for input
              - generic [ref=e261]:
                - paragraph [ref=e262]: Red flags
                - paragraph [ref=e263]: Waiting for input
              - generic [ref=e264]:
                - paragraph [ref=e265]: Referral
                - paragraph [ref=e266]: Referral wording is not available — it requires specialist approval.
                - paragraph [ref=e267]: Pending medical review
          - article [ref=e268]:
            - generic [ref=e269]:
              - heading "8.Related tools" [level=3] [ref=e270]:
                - generic [ref=e271]: "8."
                - text: Related tools
              - generic [ref=e272]: static
            - generic [ref=e273]:
              - paragraph [ref=e274]: Related tools are read by hand; no data is transferred automatically.
              - list [ref=e275]:
                - listitem [ref=e276]:
                  - paragraph [ref=e277]: TRT Optimization
                  - paragraph [ref=e278]:
                    - generic [ref=e279]: "Mapped fields:"
                    - text: latest HCT value — re-enter the latest HCT by hand; it is an optional field there
                  - paragraph [ref=e280]:
                    - generic [ref=e281]: "Freshness rule:"
                    - text: the values are comparable only when both tools use the same blood-draw date
                  - paragraph [ref=e282]:
                    - generic [ref=e283]: "Transfer:"
                    - text: Manual re-entry only
                - listitem [ref=e284]:
                  - paragraph [ref=e285]: Bloodwork Record Log
                  - paragraph [ref=e286]:
                    - generic [ref=e287]: "Mapped fields:"
                    - text: the hematocrit row of the CBC report — the same printed lab value is typed into each tool separately
                  - paragraph [ref=e288]:
                    - generic [ref=e289]: "Freshness rule:"
                    - text: the draw date printed on the report is the only freshness anchor
                  - paragraph [ref=e290]:
                    - generic [ref=e291]: "Transfer:"
                    - text: Manual re-entry only
              - generic [ref=e292]:
                - paragraph [ref=e293]: Previous and next tool
                - paragraph [ref=e294]:
                  - link "Lipid Profile Optimizer" [ref=e295] [cursor=pointer]:
                    - /url: /smarttools/tool-040-lipid-profile-optimizer
                  - text: ·
                  - link "Estrogen Management Pro" [ref=e296] [cursor=pointer]:
                    - /url: /smarttools/tool-042-estrogen-management
                - paragraph [ref=e297]: "Calculated at: Waiting for input"
              - paragraph [ref=e298]: No automatic data transfer between tools.
          - article [ref=e299]:
            - generic [ref=e300]:
              - heading "9.Sources and evidence" [level=3] [ref=e301]:
                - generic [ref=e302]: "9."
                - text: Sources and evidence
              - generic [ref=e303]: NOT_AVAILABLE
            - generic [ref=e304]:
              - generic [ref=e305]:
                - paragraph [ref=e306]: NOT_AVAILABLE — no approved source recorded.
                - paragraph [ref=e307]: The evidence file is pending approval.
                - paragraph [ref=e308]: Pending medical review
              - generic [ref=e309]:
                - paragraph [ref=e310]: What is hematocrit?
                - paragraph [ref=e311]: How it works
                - paragraph [ref=e312]: Normal range
                - paragraph [ref=e313]: Factors that affect it
                - paragraph [ref=e314]: Uncertainty
              - generic [ref=e315]:
                - paragraph [ref=e316]: Suggested reading
                - paragraph [ref=e317]: A blood-markers guide that explains what hematocrit means in plain language. Educational only — not a medical claim.
                - generic [ref=e318]:
                  - paragraph [ref=e319]: Title
                  - paragraph [ref=e320]: Subject
                  - paragraph [ref=e321]: Chapter
                  - paragraph [ref=e322]: What it offers
                  - paragraph [ref=e323]: This book does not replace medical care.
                  - link "Open book (external link)" [ref=e324] [cursor=pointer]:
                    - /url: https://mrxsteroid.example.com/books/blood-markers-guide
          - article [ref=e325]:
            - generic [ref=e326]:
              - heading "10.CSV export" [level=3] [ref=e327]:
                - generic [ref=e328]: "10."
                - text: CSV export
              - generic [ref=e329]: static
            - generic [ref=e330]:
              - paragraph [ref=e331]: The CSV file is created inside the browser only.
              - button "Download CSV" [disabled] [ref=e332]
              - paragraph [ref=e333]: Enter valid data first to enable the export.
          - article [ref=e334]:
            - generic [ref=e335]:
              - heading "11.History" [level=3] [ref=e336]:
                - generic [ref=e337]: "11."
                - text: History
              - generic [ref=e338]: NOT_AVAILABLE
            - paragraph [ref=e339]: NOT_AVAILABLE — history is blocked by the W18 storage decision.
          - article [ref=e340]:
            - generic [ref=e341]:
              - heading "12.Next actions and rating" [level=3] [ref=e342]:
                - generic [ref=e343]: "12."
                - text: Next actions and rating
              - generic [ref=e344]: static
            - generic [ref=e345]:
              - generic [ref=e346]:
                - paragraph [ref=e347]: Next step
                - paragraph [ref=e348]: NOT_AVAILABLE — pending specialist-approved wording.
              - generic [ref=e349]:
                - paragraph [ref=e350]: What not to do
                - paragraph [ref=e351]: This tool is educational; it is not a diagnosis or a prescription.
              - generic [ref=e352]:
                - paragraph [ref=e353]: When to seek care
                - paragraph [ref=e354]: NOT_AVAILABLE — pending specialist-approved wording.
              - paragraph [ref=e355]: Pending medical review
              - generic [ref=e356]:
                - paragraph [ref=e357]: Rate this tool (1–5)
                - group "Rate from 1 to 5" [ref=e358]:
                  - button "1" [ref=e359] [cursor=pointer]
                  - button "2" [ref=e360] [cursor=pointer]
                  - button "3" [ref=e361] [cursor=pointer]
                  - button "4" [ref=e362] [cursor=pointer]
                  - button "5" [ref=e363] [cursor=pointer]
                - paragraph [ref=e364]: The rating is for this view only and is not saved.
        - paragraph [ref=e365]: mrx.tool.041-hematocrit-monitor · v1.0.0
      - region "AI insight panel" [ref=e367]:
        - generic [ref=e368]:
          - heading "✨ AI results explainer" [level=2] [ref=e369]
          - status [ref=e370]: Model provider status unavailable
        - paragraph [ref=e371]: The assistant explains the tool or results you choose to share. It does not change calculations, diagnose, or provide treatment. Sending results or question text requires your consent.
        - button "Explain this tool" [ref=e372] [cursor=pointer]
    - contentinfo [ref=e373]:
      - generic [ref=e376]:
        - generic [ref=e377]:
          - generic [ref=e378]:
            - generic [ref=e383]:
              - heading "Verified Payment Gateways & Secure Processing" [level=2] [ref=e384]
              - paragraph [ref=e385]: 256-Bit SSL encrypted transactions compliant with CBE and PCI-DSS Level 1
            - generic [ref=e386]: 100% Secure Checkout
          - generic [ref=e391]:
            - generic [ref=e392]:
              - generic [ref=e393]: Egypt (EGP)
              - generic [ref=e395]:
                - generic [ref=e396]:
                  - generic [ref=e397]: InstaPay IPN
                  - generic [ref=e406]: لحظي ⚡
                - generic [ref=e407]:
                  - generic [ref=e408]: Vodafone Cash & Wallets
                  - generic [ref=e413]: فوري
                - generic [ref=e414]:
                  - generic [ref=e415]: Visa / MC / Meeza
                  - generic [ref=e420]: بنكي
                - generic [ref=e421]:
                  - generic [ref=e422]: Aman & Masary Kiosks
                  - generic [ref=e429]: نقدي
            - generic [ref=e430]:
              - generic [ref=e431]: International (USD)
              - generic [ref=e433]:
                - generic [ref=e434]:
                  - generic [ref=e435]: Stripe & Apple Pay
                  - generic [ref=e441]: 256-bit
                - generic [ref=e442]:
                  - generic [ref=e443]: PayPal Express
                  - generic [ref=e449]: Global
                - generic [ref=e450]:
                  - generic [ref=e451]: International Cards
                  - generic [ref=e456]: PCI-DSS
        - generic [ref=e457]:
          - generic [ref=e458]:
            - button "M r . X" [ref=e460] [cursor=pointer]:
              - generic [ref=e461]:
                - generic [ref=e462]: M
                - generic [ref=e463]: r
                - generic [ref=e464]: .
                - generic [ref=e465]: X
            - paragraph [ref=e467]: Precision metabolic protocol engine — body-composition modeling, adaptive nutrition & performance engineering.
            - generic [ref=e468]:
              - link "Visit our undefined" [ref=e469] [cursor=pointer]:
                - /url: https://www.facebook.com/mrxsteroid/
              - link "Visit our undefined" [ref=e472] [cursor=pointer]:
                - /url: https://x.com/Mr_X_Steroid
              - link "Visit our undefined" [ref=e475] [cursor=pointer]:
                - /url: https://www.instagram.com/prince_alex_ana/
              - link "Visit our undefined" [ref=e479] [cursor=pointer]:
                - /url: https://www.youtube.com/@IamPrince
          - navigation "General Menu" [ref=e483]:
            - heading "General Menu" [level=3] [ref=e484]
            - list [ref=e486]:
              - listitem [ref=e487]:
                - button "Home" [ref=e488] [cursor=pointer]
              - listitem [ref=e489]:
                - button "About Us" [ref=e490] [cursor=pointer]
              - listitem [ref=e491]:
                - button "Choose Your Plan" [ref=e492] [cursor=pointer]
              - listitem [ref=e493]:
                - button "Scientific Blog" [ref=e494] [cursor=pointer]
              - listitem [ref=e495]:
                - button "Careers & Opportunities" [ref=e496] [cursor=pointer]
              - listitem [ref=e497]:
                - button "Sitemap" [ref=e498] [cursor=pointer]
          - navigation "Commercial" [ref=e499]:
            - heading "Commercial" [level=3] [ref=e500]
            - list [ref=e502]:
              - listitem [ref=e503]:
                - button "Plans" [ref=e504] [cursor=pointer]
              - listitem [ref=e505]:
                - button "Shipping Policy" [ref=e506] [cursor=pointer]
              - listitem [ref=e507]:
                - button "Return & Exchange Policy" [ref=e508] [cursor=pointer]
              - listitem [ref=e509]:
                - button "Refund Policy" [ref=e510] [cursor=pointer]
          - navigation "International Legal" [ref=e511]:
            - heading "International Legal" [level=3] [ref=e512]
            - list [ref=e514]:
              - listitem [ref=e515]:
                - button "Privacy Policy" [ref=e516] [cursor=pointer]
              - listitem [ref=e517]:
                - button "Terms of Service" [ref=e518] [cursor=pointer]
              - listitem [ref=e519]:
                - button "Cookie Policy" [ref=e520] [cursor=pointer]
              - listitem [ref=e521]:
                - button "Legal Disclaimer" [ref=e522] [cursor=pointer]
              - listitem [ref=e523]:
                - button "Medical Disclaimer & High-Risk Warning" [ref=e524] [cursor=pointer]
          - navigation "Support & Help" [ref=e525]:
            - heading "Support & Help" [level=3] [ref=e526]
            - list [ref=e528]:
              - listitem [ref=e529]:
                - button "Contact the Source" [ref=e530] [cursor=pointer]
              - listitem [ref=e531]:
                - button "Support & Help Center" [ref=e532] [cursor=pointer]
              - listitem [ref=e533]:
                - button "Frequently Asked Questions" [ref=e534] [cursor=pointer]
            - heading "Global Compliance" [level=3] [ref=e535]
            - list [ref=e536]:
              - listitem [ref=e537]:
                - button "Accessibility Statement" [ref=e538] [cursor=pointer]
              - listitem [ref=e539]:
                - button "GDPR Compliance" [ref=e540] [cursor=pointer]
              - listitem [ref=e541]:
                - button "CCPA Compliance" [ref=e542] [cursor=pointer]
        - generic [ref=e543]:
          - generic [ref=e544]:
            - text: All rights reserved © 2025 George Mourice •
            - generic [ref=e545]:
              - img "Mr. X-Steroid" [ref=e549]
              - text: "\"George Mourice\""
          - generic [ref=e550]:
            - generic [ref=e551]: "SSL: 4096-BIT ENCRYPTED"
            - generic [ref=e555]: VERIFIED GATEWAY
  - region "Notifications alt+T"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('Tool 041 Hematocrit Monitor smoke test', async ({ page }) => {
  4  |   // Navigate to Tool 041
> 5  |   await page.goto('http://localhost:3000/smarttools/medical-monitoring/tool-041-hematocrit-monitor');
     |              ^ Error: page.goto: Test timeout of 30000ms exceeded.
  6  | 
  7  |   // Verify heading
  8  |   const heading = page.locator('h1');
  9  |   await expect(heading).toContainText(/Hematocrit Monitor/i);
  10 | 
  11 |   // Interaction: Add reading (Note: Initial page has 2, adding one more to reach 3)
  12 |   await page.click('button:has-text("Add reading")');
  13 | 
  14 |   // Fill first reading
  15 |   const hctInputs = page.locator('input[data-r6-field="hct"]');
  16 |   const dateInputs = page.locator('input[data-r6-field="date"]');
  17 | 
  18 |   await hctInputs.nth(0).fill('45.0');
  19 |   await dateInputs.nth(0).fill('2026-12-01');
  20 | 
  21 |   // Fill second reading
  22 |   await hctInputs.nth(1).fill('46.0');
  23 |   await dateInputs.nth(1).fill('2026-12-15');
  24 | 
  25 |   // Fill third reading
  26 |   await hctInputs.nth(2).fill('47.0');
  27 |   await dateInputs.nth(2).fill('2026-12-24');
  28 | 
  29 |   // Fill required context
  30 |   await page.selectOption('select[data-r6-field="sex"]', 'male');
  31 |   await page.fill('input[data-r6-field="weeks"]', '4');
  32 |   await page.selectOption('select[data-r6-field="on-cycle"]', 'yes');
  33 | 
  34 |   // Verify state changes to FULL (state indicator)
  35 |   const stateIndicator = page.locator('[data-r6-state="FULL"]');
  36 |   await expect(stateIndicator).toBeVisible();
  37 | 
  38 |   // Verify summary calculation
  39 |   const summary = page.locator('[data-r6-summary="full"]');
  40 |   await expect(summary).toBeVisible();
  41 | });
  42 | 
```