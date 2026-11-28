/*
 * KONFIGURACIJA PRACENJA
 *
 * Dok su oba polja prazna, sajt NE ucitava nikakvo pracenje i NE prikazuje
 * baner za kolacice. Kada upises ID-jeve, baner se pojavljuje, a Meta Pixel i
 * Google Analytics se ucitavaju tek posle sto posetilac klikne "Prihvatam".
 *
 *   metaPixelId : Meta Events Manager -> Data sources -> Pixel ID (samo cifre)
 *   clarityId   : Microsoft Clarity -> Settings -> Overview -> Project ID (kratak niz slova i cifara)
 *   ga4Id       : Google Analytics 4 -> Admin -> Data streams -> Measurement ID (G-XXXXXXXXXX)
 *
 * Posle upisa ID-jeva azuriraj politiku privatnosti ako koristis alat koji
 * ovde nije naveden.
 */
window.SV_TRACKING = {
    metaPixelId: '',
    ga4Id: 'G-Q7H3MM9FSP',
    clarityId: ''
};

// Rokovi u sekciji „Kako teče saradnja“. Prazno polje se ne prikazuje na sajtu.
// Primer: 'rok-scenarija': 'Scenario u roku od 3 radna dana'
window.SV_DEADLINES = {
  'rok-odgovora': '',
  'rok-dogovora': '',
  'rok-scenarija': '',
  'rok-produkcije': '',
  'rok-korekcija': ''
};
