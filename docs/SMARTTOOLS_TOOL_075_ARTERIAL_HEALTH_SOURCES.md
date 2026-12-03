# Tool 075 — Arterial Health Manager Sources and Scope

Reviewed: 2026-12-03

## Primary sources

1. American Heart Association / American College of Cardiology, “Top Things to Know: 2025 High Blood Pressure (BP) Guideline.” Updated August 14, 2025.  
   https://professional.heart.org/en/science-news/2025-high-blood-pressure-guideline/top-things-to-know  
   Used only for the ordinary adult reference category boundaries and the severe-range definition (above 180/120). The tool does not implement the full diagnostic or treatment guideline.

2. American Heart Association, “Higher pulse pressure in smokers may signal cardiovascular disease risk.” April 27, 2021.  
   https://www.heart.org/en/news/2021/04/27/higher-pulse-pressure-in-smokers-may-signal-cardiovascular-disease-risk  
   Defines pulse pressure as the difference between systolic and diastolic pressure. The page associates wider pulse pressure with vascular risk; the tool does not convert that association into a diagnosis or a stiffness band.

3. American Heart Association, “Measurement of Blood Pressure in Humans: A Scientific Statement From the American Heart Association.” Top Things to Know, updated March 4, 2019.  
   https://professional.heart.org/en/science-news/measurement-of-blood-pressure-in-humans/top-things-to-know  
   Lists systolic pressure, diastolic pressure, pulse pressure, mid-blood pressure and mean arterial pressure as BP components. The tool calculates PP and MAP as arithmetic components only.

4. National Lipid Association, “Lipid measurements in the management of cardiovascular diseases: Practical recommendations.” Journal of Clinical Lipidology, 2021.  
   https://www.lipidjournal.com/article/S1933-2874(21)00245-2/fulltext  
   Notes the absence of consensus for some lipid-ratio interpretation. The tool therefore reports TC/HDL and TG/HDL as arithmetic ratios without an applied cut-off.

5. “The Triglyceride/HDL Ratio as a Surrogate Biomarker for Insulin Resistance.” PMC, 2024.  
   https://pmc.ncbi.nlm.nih.gov/articles/PMC11274455/  
   Reports that proposed TG/HDL cut-offs vary by study, sex and population. This supports withholding a universal TG/HDL band.

6. “The Triglyceride/High-Density Lipoprotein Cholesterol (TG/HDL-C) Ratio as a Risk Marker for Metabolic Syndrome and Cardiovascular Disease.” PMC, 2023.  
   https://pmc.ncbi.nlm.nih.gov/articles/PMC10001260/  
   States that a single optimal cut-off may not apply across racial/ethnic subpopulations. The tool does not select one.

## Implemented scope

- `pulse_pressure_mmhg = systolic_mmhg - diastolic_mmhg`.
- `mean_arterial_pressure_mmhg = round((diastolic_mmhg + (systolic_mmhg - diastolic_mmhg) / 3) * 10) / 10`.
- `tc_to_hdl_ratio = round((total_cholesterol_mg_dl / hdl_mg_dl) * 10) / 10` when both are supplied.
- `tg_to_hdl_ratio = round((triglycerides_mg_dl / hdl_mg_dl) * 10) / 10` when both are supplied.
- AHA/ACC 2025 adult reference category from the single SBP/DBP pair.
- Age and smoking status are recorded as context and are **not scored**.
- No 0–100 arterial risk score, stiffness band, ratio cut-off, event prediction or treatment recommendation is calculated.

## Explicit exclusions

- Arterial stiffness is not measured. cfPWV, baPWV, ABI, CIMT, CAC and arterial imaging are outside this tool.
- Lipid ratios are not interpreted as dyslipidemia, insulin resistance or a cardiovascular risk category.
- A single reading is not a diagnosis and is not a substitute for a lipid panel, repeat BP measurement or clinical assessment.
- Pregnancy, symptoms, device validation, cuff size, posture, fasting status and laboratory method are not collected.
- No medication start/stop/change advice and no emergency determination.

## Why the legacy score was removed

The baseline engine assigned arbitrary points for age, smoking, pulse pressure and two lipid ratios, then labelled the total as a “stiffness risk” band. No inspected source supplies those weights, cut-offs, calibration or outcome validation. Keeping the number would present an invented clinical model as measurement. The rebuild retains only arithmetic identities, the sourced AHA category and explicit `NOT_AVAILABLE` clinical fields.
