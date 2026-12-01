/* Sky events for the Planetarium (ui/sky.js).
   Meteor showers: [name, peak month, peak day, start month, start day, end month, end day, radiant RA, radiant Dec,
   rate per hour at best (ZHR), parent body, article id]. Dates and rates follow the International Meteor Organization's
   working list; radiants are approximate (about 1 degree).
   Eclipses: [date YYYY-MM-DD, "s" solar or "l" lunar, type, where it can be seen]. From NASA's eclipse predictions
   (F. Espenak, NASA GSFC), 2026 to 2030. */
window.SKYEV={
SHOW:[
 ["Quadrantids",1,3,12,28,1,12,230,49,110,"asteroid 2003 EH1","meteors"],
 ["Lyrids",4,22,4,14,4,30,271,34,18,"comet Thatcher (C/1861 G1)","meteors"],
 ["Eta Aquariids",5,6,4,19,5,28,338,-1,50,"Halley's Comet","halley"],
 ["Southern Delta Aquariids",7,31,7,12,8,23,340,-16,25,"comet Machholz (most likely)","meteors"],
 ["Perseids",8,12,7,17,8,24,48,58,100,"comet Swift–Tuttle","meteors"],
 ["Draconids",10,8,10,6,10,10,262,54,10,"comet Giacobini–Zinner","meteors"],
 ["Orionids",10,21,10,2,11,7,95,16,20,"Halley's Comet","halley"],
 ["Leonids",11,17,11,6,11,30,152,22,15,"comet Tempel–Tuttle","meteors"],
 ["Geminids",12,14,12,4,12,20,112,33,150,"asteroid 3200 Phaethon","meteors"],
 ["Ursids",12,22,12,17,12,26,217,76,10,"comet Tuttle","meteors"]],
ECL:[
 ["2026-03-03","l","Total","East Asia, Australia, the Pacific and the Americas"],
 ["2026-08-12","s","Total","Greenland, Iceland and Spain; partial in Europe, West Africa and northern North America"],
 ["2026-08-28","l","Partial","The eastern Pacific, the Americas, Europe and Africa"],
 ["2027-02-06","s","Annular","Chile, Argentina and the Atlantic; partial in southern South America and Africa"],
 ["2027-02-20","l","Penumbral","The Americas, Europe, Africa and Asia"],
 ["2027-07-18","l","Penumbral","East Africa, Asia, Australia and the Pacific"],
 ["2027-08-02","s","Total","Spain, North Africa, Egypt, Saudi Arabia, Yemen and Somalia; partial in Europe, Africa and Asia"],
 ["2027-08-17","l","Penumbral","The Pacific and the Americas"],
 ["2028-01-12","l","Partial","The Americas, Europe and Africa"],
 ["2028-01-26","s","Annular","Ecuador, Peru, Brazil, Suriname, Spain and Portugal; partial in the Americas, western Europe and Africa"],
 ["2028-07-06","l","Partial","Europe, Africa, Asia and Australia"],
 ["2028-07-22","s","Total","Australia and New Zealand; partial in Southeast Asia"],
 ["2028-12-31","l","Total","Europe, Africa, Asia, Australia and the Pacific"],
 ["2029-01-14","s","Partial","North and Central America"],
 ["2029-06-12","s","Partial","The Arctic, Scandinavia, Alaska, northern Asia and northern Canada"],
 ["2029-06-26","l","Total","The Americas, Europe, Africa and the Middle East"],
 ["2029-07-11","s","Partial","Southern Chile and southern Argentina"],
 ["2029-12-05","s","Partial","Southern Argentina, southern Chile and Antarctica"],
 ["2029-12-20","l","Total","The Americas, Europe, Africa and Asia"],
 ["2030-06-01","s","Annular","Algeria, Tunisia, Greece, Turkey, Russia, northern China and Japan; partial in Europe, Africa and Asia"],
 ["2030-06-15","l","Partial","Europe, Africa, Asia and Australia"],
 ["2030-11-25","s","Total","Botswana, South Africa and Australia; partial in southern Africa and the Indian Ocean"],
 ["2030-12-09","l","Penumbral","The Americas, Europe, Africa and Asia"]]
};
