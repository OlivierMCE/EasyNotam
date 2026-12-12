/**
* Define an object that match a category with his displayed label in french or in english
**/
const categories = {
  "organisation_espace_procedures": prepa_FIROrga,
  "services_circulation_aerienne_VOLMET": prepa_FIRServices,
  "installations_com_surveillance": prepa_FIRInstallations,
  "GNSS_installations_radionav" : prepa_FIRGNSS,
  "reglementation_espace_aerien": prepa_reglementation,
  "avertissements_navigation": prepa_avertissement,
  "obstacles": prepa_obstacles,
  "autres_info": prepa_otherInfo
}

/**
* Defines the order of the purpose in the same category
**/
var orderedPurpose = ["NBO", "BO", "B", "M"];
/**
 * Browse the Fir object return by the server to render an HTML notams list
 * select, the element where to render the html list
 * SortedFIRNotams, the sorted notams list returned by the server
**/
function setNotamFIRSortedByCodeQ(select, SortedFIRNotams){

    var notamKey = 0;
    var htmlContent = "";
    var notamNum = 0;
    Object.entries(SortedFIRNotams).forEach(function(cat) {
        htmlContent += `<h5 class="h6"> ${categories[cat[0]]} </h5>`;
        var dispFirName;
        var previousADCode = ""
        notamNum = 0;
        var filteredNotamsByAd = [];
        var filteredNotamsByPurpose = [];
        if(cat[1].length > 0){
            Object.values(cat[1]).forEach(function(currentNotamsByCode){

            filteredNotamsByAd = currentNotamsByCode.sortedNotamsByImpactedAerodromes;

            if(filteredNotamsByAd.length > 0){
                orderedPurpose.forEach(function(currentPurpose){
                    filteredNotamsByAd.forEach(function(currentNotamsByAD){
                        filteredNotamsByPurpose = currentNotamsByAD.sortedNotamsByPurpose.filter(function(notamsWithCurrentPurpose){
                          if(notamsWithCurrentPurpose.purpose == currentPurpose){
                                return notamsWithCurrentPurpose.notam;
                          }
                        })
                        if(filteredNotamsByPurpose.length > 0) {
                            filteredNotamsByPurpose.forEach(function(currentNotamsByPurpose){
                            currentNotamsByPurpose["notam"].forEach(function(currentNotam){
                                dispFirName = true;
                                var newNotam = new notamFir(currentNotamsByAD.code, currentNotamsByAD.name, currentNotam, textFormatDate, notamKey)
                                if (dispFirName && previousADCode != currentNotamsByAD.code) {
                                    htmlContent += newNotam.getFirNameHtml();
                                }
                                previousADCode = currentNotamsByAD.code
                                htmlContent += `<ul class="list-unstyled results-filters ${(notamNum % 2 != 0 ? 'tempfond' : '')}">`;
                                htmlContent += newNotam.getTitleHtml();
                                htmlContent += newNotam.getPeriodHtml();
                                htmlContent += newNotam.getItemAHtml();
                                htmlContent += newNotam.getQLineHtml();
                                htmlContent += newNotam.getItemsHtml();
                                htmlContent += "</ul>";

                                notamNum += 1;
                                dispFirName = false;
                            });
                        });
                        }
                    });
                })
                notamKey += 1;
            }
          })
        } else {
            htmlContent += `<ul class="list-unstyled results-filters">
                             <li><small class="d-block ">NIL</small></li>
                             </ul>`;
        }
    });

        $('#id_notam_fir').html(htmlContent);
}

/**
 * Returns a li tag with some text
 * text, the text to apply in the li tag
**/
function smallInListHtml(text) {
    return `<li><small class="d-block notam-text">${text}</small></li>`;
}


/**
 * Format the entering date following the language
 * date, the date in a string format
 * language, the current language
**/
function formattedDate(date, language) {
    var y = date.split("T")[0].split("-")[0]
    var m = date.split("T")[0].split("-")[1]
    var d = date.split("T")[0].split("-")[2]

    var h = date.split("T")[1].split(":")[0]
    var mn = date.split("T")[1].split(":")[1]

    var finalDate = "";
    if(language == "fr"){
        finalDate = `${d} ${m} `;
    } else {
        finalDate = `${m} ${d} `;
    }
    finalDate += `${y} ${h}:${mn}`;

    return finalDate;
}

/**
* Returns a flight level coded on three digits
*/
function getFlightLevel(flightLevel) {
    var flightLevel = String(flightLevel);

    return (flightLevel.length == 1) ? `00${flightLevel}` : (flightLevel.length == 2) ? `0${flightLevel}` : flightLevel
}
/**
 * Define a notamFir object

    * firCode : The AD, HEL or FIR code
    * firName : The AD, HEL or FIR name
    * notam : A notam object
    * language : the current language
    * key : An integer to differenciate each notam identifier

**/
var notamFir = function(firCode, firName, notam, language, key){
    this.code = firCode;
    this.name = firName;
    this.notam = notam;
    this.language = language;
    this.key = key;
}

/**
 * Returns the FIR name to display following the current language
**/
notamFir.prototype.getFirName = function() {
    var finalFIRName = "";
    if(this.code.length >= 4) {
        var FIRCode = this.code.split(" ");
        var FIRName = this.name.split("/");
        var idx = 0;
        var idxName = 0;

        if(FIRCode.length != FIRName.length){
          var newNames = [];
          tmpName = this.name.split("/");
          for(var i = 0; i<tmpName.length; i++){
              if (tmpName[idxName].indexOf("Undefined") == 0){

                newNames[idx] = "Undefined";
                idx+=1;
                newNames[idx] = tmpName[idxName].substring("Undefined ".length, tmpName[idxName].length);
              }else if(tmpName[idxName].indexOf("Undefined") > 0){

                  newNames[idx] = tmpName[idxName].substring(0, tmpName[idxName].indexOf("Undefined"));
                  idx+=1;
                  newNames[idx] = "Undefined";
              } else {
                newNames[idx] = tmpName[idxName];
              }
            idx+=1;
            idxName += 1;
          }
          FIRName = newNames;
        }

        for (var i = 0; i < FIRCode.length; i++) {

                    if(this.language == "en" && FIRName[i].includes("FIR")){
                        FIRName[i] = FIRName[i].split(" ")[1] + " " + FIRName[i].split(" ")[0];
                    }
                    if(FIRName[i] == "Undefined" ) {
                    	if(FIRCode[i] == "LFXX"){
                    		FIRName[i] = lfxxLabel;         //lfxxLabel is define in the internationalization file
                    	}else {
                    		FIRName[i] = "FIR"
                    	}
                    }
                    finalFIRName = finalFIRName + FIRCode[i] + " " + FIRName[i] + " - ";
                }
                finalFIRName = finalFIRName.substring(0, finalFIRName.length - 2);
    }
    return finalFIRName;
}

/**
 * Returns a FIR name in an <h5> tag
**/
notamFir.prototype.getFirNameHtml = function() {
    return `<h5 class="h6 ml-3 fir-label"> ${this.getFirName()} </h5>`
}

/**
 * Returns the title of a notam
**/
notamFir.prototype.getTitle = function() {
    var notamNumber = [];
    var idx = 0;
    var zeroToAdd = 4 - String(this.notam.number).length;
    while(zeroToAdd != 0) {
        notamNumber[idx] = 0
        idx += 1;
        zeroToAdd -= 1;
    }

    for(var i = 0; i < String(this.notam.number).length; i++){
          notamNumber[idx] =  String(this.notam.number)[i]
          idx += 1;
    }

    return `${this.notam.nof}-${this.notam.series}${notamNumber.join('')}/${this.notam.year}`;
}

/**
 * Construct a `<div class="form-check"> tag.
 * The tag contained a checkbox with his label and the title of the notam
**/
notamFir.prototype.getTitleHtml = function() {
    var titleHtml = `<div class="form-check">
        <input type="checkbox" class="d-block form-control" id="${this.getInputID()}" checked/>
        <label class="form-text" for="${this.getInputID()}"></label>
        <div style="display: none;">${this.getId()}</div>
      </div>
      <li>
        <small class="d-block h6 tempstyle"> ${this.getTitle()} </small>
      </li>`
    return titleHtml
}

/**
 * Returns an identifier to differenciate each checkbox
**/
notamFir.prototype.getInputID = function() {
    return `id_notam_checkbox_${this.notam.coordinates}_${this.code} ${this.name} _${this.key}_${this.notam.id}`

}

/**
 * Returns the identifier of a notam
**/
notamFir.prototype.getId = function() {
    return this.notam.id;
}

/**
 * Returns a li tag with itemA value for content
**/
notamFir.prototype.getItemAHtml = function() {
    return smallInListHtml(`A) ${this.notam.itemA}`);
}

/**
 * Returns the formated start validity of a notam
**/
notamFir.prototype.getStartValidity = function() {
    return formattedDate(this.notam.startValidity, this.language);
}

/**
 * Returns the formated end validity of a notam
**/
notamFir.prototype.getEndValidity = function() {
    var endDate = this.notam.endValidity;

    if (endDate == "PERM") {
        return endDate;
    } else {
        return formattedDate(endDate, this.language);
    }

}
/**
* Checks if the ending date is estimated
* Returns an String to identify notam with estimation
*/
notamFir.prototype.isEstimate = function() {
    return typeof this.notam.estimation !== "undefined" ? "EST" : ""
}
/**
 * Returns an li tag with the periode of validity of a notam
**/
notamFir.prototype.getPeriodHtml = function() {
    if (this.language == "fr") {
        return smallInListHtml(`DU: ${this.getStartValidity()} AU: ${this.getEndValidity()} ${this.isEstimate()}`) ;
     } else {
        return smallInListHtml(`FROM: ${this.getStartValidity()} TO: ${this.getEndValidity()} ${this.isEstimate()}`);
     }
}


/**
 *  put new format qLine radius at 3 digit
**/
notamFir.prototype.radiusFormat = function() {

    return (parseInt(this.notam.radius,10)<10?'00':parseInt(this.notam.radius,10)<100?'0':'') + this.notam.radius;
}

/**
 * Returns a formated qLine
**/
notamFir.prototype.getQLine = function() {
    var qLine = this.notam.qLine;
    return `${qLine.fir} / Q${qLine.code23}${qLine.code45} / ${qLine.traffic} / ${qLine.purpose} / ${qLine.scope} / ${getFlightLevel(qLine.lower)}/${getFlightLevel(qLine.upper)} / ${this.notam.coordinates}${this.radiusFormat()}`
}

/**
 * Returns a li tag with qLine for content
**/
notamFir.prototype.getQLineHtml = function() {
    return smallInListHtml(`Q\) ${this.getQLine()}`)
}

/**
 * Returns an object with all other items
**/
notamFir.prototype.getAllItems = function() {
    var itemsList = {}
    var currNotam = this.notam;
    var currLang = this.language;
    Object.keys(currNotam).forEach(function(key){
        if(key.indexOf("item") > -1 && key != "itemA"){
            if(key == "itemE" && currNotam.multiLanguage.itemE != "")   {
                itemsList[key] = currNotam.multiLanguage.itemE;
            } else {
                itemsList[key] = currNotam[key];
            }
        };
     })

     return itemsList;
}

/**
 * Returns a list of li tag that containing each items
**/
notamFir.prototype.getItemsHtml = function() {
    var itemsList = this.getAllItems();
    var itemHtml = "";
    Object.keys(itemsList).forEach(function(key) {
        itemHtml += smallInListHtml(`${key.slice(4)}\) ${itemsList[key]}`)
    })
    return itemHtml
}