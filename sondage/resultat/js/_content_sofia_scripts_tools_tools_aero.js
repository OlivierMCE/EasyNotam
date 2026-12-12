/** Init function for all aerodromes
- First input is the aerodrome input field
- Second input is the error to display if the aerodrome format is not OK
- Third input is a boolean to display all aerodrome or only french one (true : only french, false : all)
- Fourth input is a boolean to make an aerodrome compulsory or not (true : compulsory, false : optional)
- Fifith input is to tell if helistations without oaci code is authorized
**/
function initAero(aeroInput, aeroError, fr, compulsory, allowHeli) {

    var oaciCodes = fr ? txtOACIFr : txtOACI;

    if( $('#' + aeroInput).length ) {
        $('#' + aeroInput).autocomplete({
            lookup: oaciCodes,
            showNoSuggestionNotice: true,
            noSuggestionNotice: txtNoResults,
            autoSelectFirst: true,
            onSelect: function (suggestion) {
            	
                var aerodromeField = document.getElementById(aeroInput);
                aerodromeField.value = suggestion.data.toUpperCase();
                if(!aerodromeField.id.includes("createPlnForm")) {
                    checkAeroNameFormatInput(document.getElementById(aeroInput), txtOACIFr, aeroError, true, allowHeli);
                } else {
                    aerodromeField.dispatchEvent(checkErrorsOnAerodromesField);
                }
            }
        });

        $( document).on( 'blur', '#' + aeroInput, function( e ) {
            if(!e.target.id.includes("createPlnForm")) {
                document.getElementById(aeroInput).value = e.target.value.toUpperCase();
                checkAeroNameFormatInput(document.getElementById(aeroInput), oaciCodes, aeroError, compulsory, allowHeli);
            }
        });
    }
}

function initAeroNoZ(aeroInput, aeroError, fr, compulsory, allowHeli) {

    if( $('#' + aeroInput).length ) {
        $('#' + aeroInput).autocomplete({
            lookup: txtOACI,
            showNoSuggestionNotice: true,
            noSuggestionNotice: txtNoResults,
            autoSelectFirst: true,
            onSelect: function (suggestion) {
                document.getElementById(aeroInput).value = suggestion.data.toUpperCase();
                checkAeroNameFormatInput(document.getElementById(aeroInput), txtOACI, aeroError, allowHeli);
            }
        });
        if (compulsory) {
            $( document).on( 'blur', '#' + aeroInput, function( e ) {
                var altId = e.target.id;
               	var heliportNavigationError = "error_no_heliport_navigation"+altId;
               	var isNotAPrepaPage = location.href.indexOf("notamadminsearch") == 0
               	var isSearchMeteoOpmet = document.getElementById("meteo_search_opmet") !== null;
               	var isAeroNameValid = checkAeroNameFormatInput(document.getElementById(aeroInput), txtOACI, aeroError, true, allowHeli);
                document.getElementById(aeroInput).value = document.getElementById(aeroInput).value.toUpperCase();
                
                var selection = document.querySelectorAll('#id_aero_nav_list > div input');
                degaList = new Array;
                selection.forEach(function(field){
                	degaList.push(field.value);
                });
                
                if(aeroInput == 'id_aerodeplocal_val' || aeroInput == 'id_aerodep_val'){
                    displayForeignOACIInformation(document.getElementById(aeroInput), txtOACI);
                    return
                }
                
                if(aeroInput == "id_aerodest_val" || aeroInput == "id_aerodep_notam_val" || aeroInput == "id_aerodest_notam_val"){
                	return
                }
                
                if(!isAeroNameValid){
                   	document.getElementById(heliportNavigationError).style.display = "none";
                	return
                }

                if(isNotAPrepaPage){
                	return
                }
                
                var isAeroValid = isAeroNameValid;
                if (isSearchMeteoOpmet) {
					isAeroValid = isAeroNameValid && validateIsNotAnHeliport({aerodrome: document.getElementById(altId), errorId: heliportNavigationError});
				}
                
                if(!isAeroValid){
                	addErrorField(`#${altId}`);
                    document.getElementById(heliportNavigationError).style.display = "block";
                } else {
                   	removeErrorField(`#${altId}`)
                   	if(document.getElementById(heliportNavigationError)){
                   		document.getElementById(heliportNavigationError).style.display = "none";
                   	}
                	
                }
            });
        } else {
           $( document).on( 'blur', '#' + aeroInput, function( e ) {
               document.getElementById(aeroInput).value = document.getElementById(aeroInput).value.toUpperCase();
           });
        }
    }
}

function initTypeAircraft(typeAircraftInput, typeAircraftError) {
    if( $('#' + typeAircraftInput).length ) {
        $('#' + typeAircraftInput).autocomplete({
            lookup: txtTypeAircraft,
            showNoSuggestionNotice: true,
            noSuggestionNotice: txtNoResults,
            autoSelectFirst: true,
            onSelect: function (suggestion) {
                document.getElementById(typeAircraftInput).value = suggestion.data.toUpperCase();
                checkTypeAircrafNameFormatInput(document.getElementById(typeAircraftInput), typeAircraftError);
            }
        });

        $( document).on( 'blur', '#' + typeAircraftInput, function( e ) {
            document.getElementById(typeAircraftInput).value = document.getElementById(typeAircraftInput).value.toUpperCase();
            checkTypeAircrafNameFormatInput(document.getElementById(typeAircraftInput), typeAircraftError);
        });
    }
}

function initFir(firInput, firError) {

    if( $('#' + firInput).length ) {
        $('#' + firInput).autocomplete({
            lookup: txtFIR,
            showNoSuggestionNotice: true,
            noSuggestionNotice: txtNoResults,
            autoSelectFirst: true,
            onSelect: function (suggestion) {
                document.getElementById(firInput).value = suggestion.data.toUpperCase();
                checkFirNameFormatInput(document.getElementById(firInput), firError);
            }
        });

        $( document).on( 'blur', '#' + firInput, function( e ) {
            document.getElementById(firInput).value = document.getElementById(firInput).value.toUpperCase();
            checkFirNameFormatInput(document.getElementById(firInput), firError);
        });
    }

}

function initNof(nofInput) {

    if( $('#' + nofInput).length ) {
        $('#' + nofInput).autocomplete({
            lookup: txtNOF,
            autoSelectFirst: true,
            onSelect: function (suggestion) {
                document.getElementById(nofInput).value = suggestion.data.toUpperCase();
                 checkNofNameFormatNof(document.getElementById(nofInput));
            }
        });

        $( document).on( 'blur', '#' + nofInput, function( e ) {
            document.getElementById(nofInput).value = document.getElementById(nofInput).value.toUpperCase();
             checkNofNameFormatNof(document.getElementById(nofInput));
        });
    }

}

/*
	Initialize PIB admin number year value
	@param pibNumberYearInput: The year input field
*/
function initPibAdminNumberYear(pibNumberYearInput) {
	 if( $('#' + pibNumberYearInput).length ) {
		// Set The year to current year formatted with 2 digits
		document.getElementById(pibNumberYearInput).value = new Date().getFullYear() % 100;
	}
}

function triggerEventOnInput(idInput) {
    //Trigger the native JS "change" event (addEventListener)
    var evt = document.createEvent('HTMLEvents');
    evt.initEvent('change', true, true);
    //            ^         ^     ^
    //            |         |     cancelable
    //            |         bubbles
    //            type
    var el = document.getElementById(idInput);
    el.dispatchEvent(evt);
}

function checkTypeAircrafNameFormatInput(val, error) {
    var obj = txtTypeAircraft.find(o => o.data === (val.value).toUpperCase());
    isValid = obj == undefined ? false : true;
    if(!isValid) {
         $('#'+val.id).addClass('has-error');
         $('#'+val.id).parent().addClass('has-error');
         document.getElementById(error).style.display = 'block';
    } else {
        $('#'+val.id).removeClass('has-error');
        $('#'+val.id).removeClass('is-invalid');
        $('#'+val.id).parent().removeClass('has-error');
        document.getElementById(error).style.display = 'none';
    }
    return isValid;
}

function checkAeroNameFormatInput(val, txtFile, error,  mandatory, acceptHelistationWithoutOACI) {
    var obj = txtFile.find(o => o.data === (val.value).toUpperCase());
    isValid = obj == undefined ? false : true;
    if (!isValid && acceptHelistationWithoutOACI) {
		isValid = checkHelistationWithoutOACIValidity(val.value);
	}
    if (!mandatory) {
        if (val.value == "") {
            isValid = true;
        }
    }

    if(!isValid) {
        switch (val.id) {
            case 'id_aerodep_val':
                // NOTAM Trajet Navigation
                if (document.getElementById("prepa_aerodestError").style.display == 'none') {
                    $('#id_aerodest_val').removeClass('has-error');
                    $('#id_aerodest_val').removeClass('is-invalid');
                    $('#id_aerodest_val').parent().removeClass('has-error');
                }
                $('#prepa_aerodestError2').hide();
                break;
            case 'id_aerodest_val':
                // NOTAM Trajet Navigation
                if (document.getElementById("prepa_aerodepError").style.display == 'none') {
                    $('#id_aerodep_val').removeClass('has-error');
                    $('#id_aerodep_val').removeClass('is-invalid');
                    $('#id_aerodep_val').parent().removeClass('has-error');
                }
                $('#prepa_aerodestError2').hide();
                break;
            case 'id_aerodep_notam_val':
                // NOTAM Route Etroite
                if (document.getElementById("oaci_error_notam_dest").style.display == 'none') {
                    $('#id_aerodest_notam_val').removeClass('has-error');
                    $('#id_aerodest_notam_val').removeClass('is-invalid');
                    $('#id_aerodest_notam_val').parent().removeClass('has-error');
                }
                $('#oaci_error2_notam_dest').hide();
                break;
            case 'id_aerodest_notam_val':
                // NOTAM Route Etroite
                if (document.getElementById("oaci_error_notam_departure").style.display == 'none') {
                    $('#id_aerodep_notam_val').removeClass('has-error');
                    $('#id_aerodep_notam_val').removeClass('is-invalid');
                    $('#id_aerodep_notam_val').parent().removeClass('has-error');
                }
                $('#oaci_error2_notam_dest').hide();
                break;
            default:
                break;
         }
        $('#'+val.id).addClass('has-error');
        $('#'+val.id).parent().addClass('has-error');
        document.getElementById(error).style.display = "block";
    } else {
        switch (val.id) {
            case 'id_aerodep_val':
                // NOTAM Trajet Navigation
                $('#'+val.id).removeClass('has-error');
                $('#'+val.id).removeClass('is-invalid');
                $('#'+val.id).parent().removeClass('has-error');
                document.getElementById(error).style.display = 'none';

                if (document.getElementById("prepa_aerodestError").style.display == 'none') {
                    isAerodepWithAerodestValid(val);
                }
                break;
            case 'id_aerodest_val':
                // NOTAM Trajet Navigation
                $('#'+val.id).removeClass('has-error');
                $('#'+val.id).removeClass('is-invalid');
                $('#'+val.id).parent().removeClass('has-error');
                document.getElementById(error).style.display = 'none';

                if (document.getElementById("prepa_aerodepError").style.display == 'none') {
                    isAerodepWithAerodestValid(val);
                }
                break;
            case 'id_aerodep_notam_val':
                // NOTAM Route Etroite
                $('#'+val.id).removeClass('has-error');
                $('#'+val.id).removeClass('is-invalid');
                $('#'+val.id).parent().removeClass('has-error');
                document.getElementById(error).style.display = 'none';

                if (document.getElementById("oaci_error_notam_dest").style.display == 'none') {
                    isAerodepWithAerodestValid(val);
                }
                break;
            case 'id_aerodest_notam_val':
                // NOTAM Route Etroite
                $('#'+val.id).removeClass('has-error');
                $('#'+val.id).removeClass('is-invalid');
                $('#'+val.id).parent().removeClass('has-error');
                document.getElementById(error).style.display = 'none';

                if (document.getElementById("oaci_error_notam_departure").style.display == 'none') {
                    isAerodepWithAerodestValid(val);
                }
                break;
            case 'id_createPlnForm_alt1':
                //Alt 1 from depot pln
                document.getElementById(error).style.display = 'none';
                if (document.getElementById("createPln_errorIntegriteDagt1").style.display == 'none') {
                    $('#'+val.id).removeClass('has-error');
                    $('#'+val.id).removeClass('is-invalid');
                    $('#'+val.id).parent().removeClass('has-error');
                }
                break;
            case 'id_createPlnForm_alt2':
                //Alt 2 from depot pln
                document.getElementById(error).style.display = 'none';
                if (document.getElementById("createPln_errorIntegriteDagt2").style.display == 'none') {
                    $('#'+val.id).removeClass('has-error');
                    $('#'+val.id).removeClass('is-invalid');
                    $('#'+val.id).parent().removeClass('has-error');
                }
                break;
            default :
                $('#'+val.id).removeClass('has-error');
                $('#'+val.id).removeClass('is-invalid');
                $('#'+val.id).parent().removeClass('has-error');
                document.getElementById(error).style.display = 'none';
                break;
         }
    }

    return isValid;
}

/*
* check if the OACI code is foreign or not according to LOCAL or NAVIGATION.
* If it's not, button send FPL is disabled,
* and show an error message.
*/
function displayForeignOACIInformation(element, txtFile){

    removeForeignOACIInformation();

    let href = window.location.pathname.split("/").pop();
    if(href != 'createfpl.html'){

        let oaci = txtFile.find(o => o.data === (element.value).toUpperCase());
        let isValid = oaci == undefined ? false : true;

        if(!isValid){ return; }

        if(oaci.FR == "NON"){
            $('#id_createFplFromPrepa').prop("disabled",true);

            // Création Div d'information
            let foreignOACIInfo = document.createElement("div");
            foreignOACIInfo.setAttribute("id", "prepa_foreignOACIInfo");
            foreignOACIInfo.className = "form-text text-muted";
            foreignOACIInfo.innerHTML = prepa_foreignOACIInfo;

            // Si vol 'LOCAL'
            if($('#id_navigationFlightFields').css('display') != 'none'){
                $('#id_aerodep_val').after(foreignOACIInfo);
            }

            // Si vol 'NAVIGATION'
            if($('#id_localFlightFields').css('display') != 'none'){
                $('#id_aerodeplocal_val').after(foreignOACIInfo);
            }

            return;
        }

    }

}

function removeForeignOACIInformation(){

    $('#id_createFplFromPrepa').prop("disabled",false); // Button "Déposer le FPL" activé
    $('#prepa_foreignOACIInfo').remove(); // suppression message information

}

function isAerodepWithAerodestValid(val){
    if(val == null) {
        return false;
    }

    var isValid = null;
    switch (val.id) {
        case 'id_aerodep_val':
        case 'id_aerodest_val':
            // NOTAM Trajet Navigation
            isValid = checkAerodepWithAerodest('id_aerodep_val', 'id_aerodest_val', 'prepa_aerodestError2', false);
            displayAerodepWithAerodestInfoMessage('id_aerodep_val', 'id_aerodest_val', 'prepa_aerodestInfo');
            return isValid;
        case 'id_aerodep_notam_val':
        case 'id_aerodest_notam_val':
            // NOTAM Route Etroite
            isValid = checkAerodepWithAerodest('id_aerodep_notam_val', 'id_aerodest_notam_val', 'oaci_error2_notam_dest', false);
            displayAerodepWithAerodestInfoMessage('id_aerodep_notam_val', 'id_aerodest_notam_val', 'oaci_info_notam_dest');
            return isValid;
        default:
            return false;
    }

}

function checkAerodepWithAerodest(aerodepId, aerodestId, errorId, isDynamic) {
    let waypointsinput = document.querySelectorAll('#wayPoints_list > div.input-group > input');

    function hideAeroErrorMessage(){
        $('#' + aerodepId).removeClass('has-error');
        $('#' + aerodepId).parent().removeClass('has-error');

        $('#' + aerodestId).removeClass('has-error');
        $('#' + aerodestId).parent().removeClass('has-error');

        $('#' + errorId).hide();
    }

    function showAeroErrorMessage(){
        $('#' + aerodepId).addClass('has-error');
        $('#' + aerodepId).parent().addClass('has-error');
        $('#' + aerodestId).addClass('has-error');
        $('#' + aerodestId).parent().addClass('has-error');
        $('#' + errorId).show();

        if(isDynamic) {
            let element = document.getElementById(errorId);
            WB.navigator.scrollToError(element);
        }
    }

    if(waypointsinput.length > 0){
        var waypointsEmpty = 0;
        for(var i = 0; i < waypointsinput.length; i++){

            if(($('#' + aerodepId).val() !== '' && $('#' + aerodestId).val() !== '')) {
                 if($('#' + aerodepId).val() == $('#' + aerodestId).val()) {
                     if(waypointsinput[i].value == ''){
                         waypointsEmpty++;
                     }
                 }
            }

            if(waypointsinput.length == waypointsEmpty){
                showAeroErrorMessage();
                return false;
            }
        }
        hideAeroErrorMessage();
        return true;
    }

    if($('#' + aerodepId).val() == '' && $('#' + aerodestId).val() == '') {
        hideAeroErrorMessage();
        return true;
    }

    if($('#' + aerodepId).val() !== $('#' + aerodestId).val()) {
        hideAeroErrorMessage();
        return true;
    }

    // Afficher message d'erreur
    showAeroErrorMessage();
    return false;
}

function displayAerodepWithAerodestInfoMessage(aerodepId, aerodestId, infoId) {
    let waypointsinput = document.querySelectorAll('#wayPoints_list > div.input-group > input');

    if(waypointsinput.length <= 0){
        $('#' + infoId).hide();
        return;
    }

    if(waypointsinput.length > 0){
        var waypointsEmpty = 0;
        for(var i = 0; i < waypointsinput.length; i++){
            if(waypointsinput[i].value == ''){
                waypointsEmpty++;
            }

            if(waypointsinput.length == waypointsEmpty){
                $('#' + infoId).hide();
                return;
            }
        }
    }

    if($('#' + aerodepId).val() == '' && $('#' + aerodestId).val() == '') {
        $('#' + infoId).hide();
        return;
    }

    if($('#' + aerodepId).val() !== $('#' + aerodestId).val()) {
        $('#' + infoId).hide();
        return;
    }

    // Afficher message d'information
    $('#' + infoId).show();
}

function checkFirNameFormatInput(val, error) {
    var obj = txtFIR.find(o => o.data === (val.value).toUpperCase());
    isValid = obj == undefined ? false : true;
    if(!val.className.includes('has-error')) {
         var divError = document.createElement('div');
         divError.className = 'invalid-feedback fir_error';
         divError.id = error + val.id;
         divError.innerHTML = errorFirName;

         $('#' + val.id).addClass('has-error');
         $('#' + val.id).parent().addClass('has-error');

         $('#' + val.id).parent().after(divError);
         document.getElementById(error + val.id).style.display = 'block';
    }

    if(isValid) {
        $('#' + val.id).removeClass('has-error');
        $('#' + val.id).parent().removeClass('has-error');
        $('#' + error + val.id).remove();
    }
    return isValid;
}

function addAero(aero, noZ) {
    if ($("#id_aero_list").children().length > 0 && $("#id_aero_list").children().length < 40) {
        if ($("#id_aero_list").children().length == 39) {
            document.getElementById("id_button_add_aerodrome").disabled = true;
        }

        var old_id_aero = $(".aeroname:last > div > input").attr("id");
        var nb = Number( old_id_aero.match(/[0-9]+/)[0] );
        var id_aero = old_id_aero.match(/[a-z_]+/)[0] + String(nb+1);
        $("#id_aero_list").append("<div class='mb-2 aeroname'><div class='input-group'><input class='form-control maj' style='text-transform: uppercase;' id="+id_aero+"><span class='input-group-addon' onclick='suppAero(this.parentElement)'><span class='icon-close'></span></span></div><div id='prepa_notam_aeroNotValid"+id_aero+"' class='invalid-feedback local_error' style='display:none;'>" + errorAeroName + "</div><div id='error_no_heliport_navigation"+id_aero+"' class='invalid-feedback local_error' style='display:none;'>" + errorHeliportInAero + "</div></div>");
        if (noZ) {
            initAeroNoZ(id_aero, "prepa_notam_aeroNotValid"+id_aero, false, true, true);
        } else {
            initAero(id_aero, "prepa_notam_aeroNotValid"+id_aero, false, true, true);
        }

        if (aero) {
            document.getElementById(id_aero).value = aero;
        }

    } else if ($("#id_aero_list").children().length == 0){
    	var className = "";
    	if(document.location.pathname.indexOf("meteo") > -1){
    		className = " meteo ";
    	}
        $("#id_aero_list").append("<div class='mb-2 aeroname'><div class='input-group'><input class='form-control maj "+ className +"' style='text-transform: uppercase;' id='id_aero1' ></div><div id='prepa_notam_aeroNotValidid_aero1' class='invalid-feedback local_error' style='display:none;'>" + errorAeroName + "</div><div id='error_no_heliport_navigationid_aero1' class='invalid-feedback local_error' style='display:none;'>" + errorHeliportInAero + "</div></div>");
        if (noZ) {
            initAeroNoZ("id_aero1", "prepa_notam_aeroNotValidid_aero1", false, true, true);
        } else {
            initAero("id_aero1", "prepa_notam_aeroNotValidid_aero1", false, true, true);
        }

        if (aero) {
            document.getElementById('id_aero1').value = aero;
        }
    }
}

function addAeroNav(aero) {
    if ($("#id_aero_nav_list").children().length > 0 && $("#id_aero_nav_list").children().length < 40) {
        if ($("#id_aero_nav_list").children().length == 39) {
            document.getElementById("id_button_add_aerodrome").disabled = true;
        }

        var old_id_aero = $(".aeroname:last > div > input").attr("id");
        var nb = Number( old_id_aero.match(/[0-9]+/)[0] );
        var id_aero = old_id_aero.match(/[a-z_]+/)[0] + String(nb+1);
        var duplicatedAerodromeError = "prepa_errorIntegriteDagt" + id_aero;
        $("#id_aero_nav_list").append("<div class='mb-2 aeroname'><div class='input-group'><input class='form-control maj' style='text-transform: uppercase;' id="+id_aero+"><span class='input-group-addon' onclick='suppAero(this.parentElement)'><span class='icon-close'></span></span></div><div id='prepa_notam_aeroNotValid"+id_aero+"' class='invalid-feedback local_error' style='display:none;'>" + errorAeroName + "</div><div id='prepa_errorIntegriteDagt" + id_aero + "' class='invalid-feedback' style='display:none;'>" + errorIntegriteAero + "</div><div id='error_no_heliport_navigation" + id_aero + "' class='invalid-feedback' style='display:none;'>" + errorIsHeliportNavigation + "</div></div>");

        initAeroNoZ(id_aero, "prepa_notam_aeroNotValid"+id_aero, false, true, true);

        if (aero) {
            document.getElementById(id_aero).value = aero;
        }

        $( document ).on( 'blur', '#' + id_aero, function( e ) {
            if (document.getElementById("prepa_notam_aeroNotValid" + id_aero).style.display == "none") {
                if (document.getElementById("id_aerodep_val") != null && document.getElementById("id_aerodest_val") != null) {
                	removeErrorField('#'+duplicatedAerodromeError);
                	document.getElementById(duplicatedAerodromeError).style.display = "none"
                    if (!checkAeroAlt("id_aerodep_val", id_aero) || !checkAeroAlt("id_aerodest_val", id_aero) || !checkAeroAlt("id_aerodeplocal_val", id_aero)) {
                    	addErrorField('#'+duplicatedAerodromeError);
                    	document.getElementById(duplicatedAerodromeError).style.display = "block";
                    }
                } else if (document.getElementById("id_aerodep_notam_val") != null && document.getElementById("id_aerodest_notam_val") != null) {
                	removeErrorField('#'+duplicatedAerodromeError);
                	document.getElementById(duplicatedAerodromeError).style.display = "none"
                    if (!checkAeroAlt("id_aerodep_notam_val", id_aero) ||  !checkAeroAlt("id_aerodest_notam_val", id_aero)) {
                    	addErrorField('#'+duplicatedAerodromeError);
                    	document.getElementById(duplicatedAerodromeError).style.display = "block";
                    }
                }
            } else {
                document.getElementById("prepa_errorIntegriteDagt" + id_aero).style.display = "none"
            }
        });

    } else if ($("#id_aero_nav_list").children().length == 0){
        $("#id_aero_nav_list").append("<div class='mb-2 aeroname'><div class='input-group'><input class='form-control maj' style='text-transform: uppercase;' id='id_aeronav1'><span class='input-group-addon' onclick='suppAero(this.parentElement)'><span class='icon-close'></span></span></div><div id='prepa_notam_aeroNotValidid_aeronav1' class='invalid-feedback local_error' style='display:none;'>" + errorAeroName + "</div><div id='prepa_errorIntegriteDagtid_aeronav1' class='invalid-feedback' style='display:none;'>" + errorIntegriteAero + "</div><div id='error_no_heliport_navigationid_aeronav1' class='invalid-feedback' style='display:none;'>" + errorIsHeliportNavigation + "</div></div>");

        initAeroNoZ("id_aeronav1", "prepa_notam_aeroNotValidid_aeronav1", false, true, true);

        if (aero) {
            document.getElementById('id_aeronav1').value = aero;
        }

        $( document ).on( 'blur', '#id_aeronav1', function( e ) {
            if (document.getElementById("prepa_notam_aeroNotValidid_aeronav1").style.display == "none") {
                if (document.getElementById("id_aerodep_val") != null && document.getElementById("id_aerodest_val") != null) {
                    if (!checkAeroAlt("id_aerodep_val", "id_aeronav1") ||  !checkAeroAlt("id_aerodest_val", "id_aeronav1") || !checkAeroAlt("id_aerodeplocal_val", "id_aeronav1")) {
                    	addErrorField('#prepa_errorIntegriteDagtid_aeronav1');
                       document.getElementById('prepa_errorIntegriteDagtid_aeronav1').style.display = "block";
                    } else {
                    	removeErrorField('#prepa_errorIntegriteDagtid_aeronav1');
                    	document.getElementById('prepa_errorIntegriteDagtid_aeronav1').style.display = "none";
                    }
                    
                } else if (document.getElementById("id_aerodep_notam_val") != null && document.getElementById("id_aerodest_notam_val") != null) {
                    if (!checkAeroAlt("id_aerodep_notam_val", e.target.id) || !checkAeroAlt("id_aerodest_notam_val", e.target.id)) {
                    	addErrorField('#prepa_errorIntegriteDagt' + e.target.id);
                        document.getElementById('prepa_errorIntegriteDagt' + e.target.id).style.display = "block";
                    }else {
                    	removeErrorField('#prepa_errorIntegriteDagt' + e.target.id);
                        document.getElementById('prepa_errorIntegriteDagt' + e.target.id).style.display = "none";
                    }
                }
            } else {
                document.getElementById("prepa_errorIntegriteDagtid_aeronav1").style.display = "none"
            }
        });
    }
}

function addFir(fir) {
    if ($("#id_fir_list").children().length > 0 && $("#id_fir_list").children().length < 10) {
        if ($("#id_fir_list").children().length == 9) {
            document.getElementById("id_button_add_FIR").disabled = true;
        }
        var old_id_fir = $(".firname:last > div > input").attr("id");
        var nb = Number(old_id_fir.slice(-1));
        var id_fir = old_id_fir.substring(0, old_id_fir.length-1) + String(nb+1);
        $("#id_fir_list").append("<div class='mb-2 firname'><div class='input-group'><input class='form-control maj' style='text-transform: uppercase;' id="+id_fir+"><span class='input-group-addon' onclick='suppFir(this.parentElement)'><span class='icon-close'></span></span></div><div id='prepa_notam_firNotValid" + id_fir + "' class='invalid-feedback local_error' style='display:none;'>" + errorFirName + "</div></div>");
        initFir(id_fir, "prepa_notam_firNotValid");

        if(fir) {
            document.getElementById(id_fir).value = fir.toUpperCase();
        }

    } else {
        $("#id_fir_list").append("<div class='mb-2 firname'><div class='input-group'><input class='form-control maj' style='text-transform: uppercase;' id='id_fir1'></div><div id='prepa_notam_firNotValidid_fir1' class='invalid-feedback local_error' style='display:none;'>" + errorFirName + "</div></div>");
        initFir("id_fir1", "prepa_notam_firNotValid");

        if(fir) {
            document.getElementById("id_fir1").value = fir.toUpperCase();
        }
    }
}

function suppAero(suppButton) {
   $(suppButton).closest(".aeroname").remove();
   degaList = degaList.filter(f => f != $(suppButton)[0].firstElementChild.value)
   document.getElementById("id_button_add_aerodrome").disabled = false;
}

function suppFir(suppButton) {
   $(suppButton).closest(".firname").remove();
   document.getElementById("id_button_add_FIR").disabled = false;
}

function checkFirListNameValid() {
    var isValid = true;
    $('.fir_error').remove();
    var listeFir = document.querySelectorAll('#id_fir_list .input-group > input');
        Object.keys(listeFir).forEach(function(key) {
            if(listeFir[key].value === '') {
                checkFirNameFormatFir(listeFir[key].value);
                isValid = false;
            }
            else if(listeFir[key].className.includes('has-error')) {
                checkFirNameFormatFir(listeFir[key].value);
            }
        })
        return isValid;
}

function checkFirNameFormatFir(val) {
    var idError = 'prepa_notam_firNotValid';
    var obj = txtFIR.find(o => o.data === (val.value).toUpperCase());
    isValid = obj == undefined ? false : true;
    if(!val.className.includes('has-error')) {
         var divError = document.createElement('div');
         divError.className = 'invalid-feedback fir_error';
         divError.id = idError + val.id;
         divError.innerHTML = errorFirName;

         $('#'+val.id).addClass('has-error');
         $('#'+val.id).parent().addClass('has-error');

         $('#'+val.id).parent().after(divError);
         document.getElementById(idError+val.id).style.display = 'block';
    }

    if(isValid) {
      $('#'+val.id).removeClass('has-error');
      $('#'+val.id).parent().removeClass('has-error');
      $('#'+idError+val.id).remove();
    }
    return isValid;
}

function checkAeroList() {
    if (document.getElementById("id_aero_list") == null) {
        return true;
    }
    var listeAero = document.querySelectorAll('#id_aero_list .input-group > input');
    var isValid = listeAero.length != 0 ;
    toggleErrorMessage('prepa_notam_aerolistError', isValid);
    var notValidAlternateAerodrome = [];
    var aeroNumber;
    
    Object.values(listeAero).forEach(function(aerodrome){
    	aeroNumber = aerodrome.id.match(/\d+/)[0]
        if(!validateIsNotAnHeliport({
            aerodrome: aerodrome,
            errorId: `error_no_heliport_navigation${aeroNumber}`
        })){
            notValidAlternateAerodrome.push(aerodrome);
        }
    })
    if( notValidAlternateAerodrome.length > 0){
        WB.navigator.scrollToError(notValidAlternateAerodrome[0]);
        isValid = false;
    }
    
    return isValid;
}

function checkAeroListIsValid(error) {
    var isValid = true;
    var listeAero = document.querySelectorAll('#id_aero_list .input-group > input');
    Object.keys(listeAero).forEach(function(key) {
        if(listeAero[key].value === '') {
            isValid = checkAeroNameFormatInList(listeAero[key], error);
        }
        else if(listeAero[key].className.includes('has-error')) {
            isValid = false;
        }
    })
    return isValid;
}

/**
 * Checks if the list of alternate aerodrome contains at least one heliport
 */
function checkAeroListNavIsValid(error) {
    var isValid = true;
    var listeAero = document.querySelectorAll('#id_aero_nav_list .input-group > input');
    var notValidAlternateAerodrome = [];
    // valid if nothing in the alternate aerodrome list
    if (listeAero.length == 0) {
        return isValid;
    }
    Object.values(listeAero).forEach(function(aerodrome){
        isValid = checkAeroNameFormatInList(aerodrome, error) 
        	|| checkHelistationWithoutOACIValidity(aerodrome.value);
        
        if(!isValid){
    	 	notValidAlternateAerodrome.push(aerodrome);
        }
    })
    // not valid if at least one aerodrome in the list is an Heliport
    if( notValidAlternateAerodrome.length > 0){
        WB.navigator.scrollToError(notValidAlternateAerodrome[0]);
        isValid = false;
    }

    return isValid;
}

/**
 * Checks if the given aerodrome is contained in the list of icao code
 **/

function checkAeroNameFormatInList(val, error) {
    var obj = txtOACI.find(o => o.data === (val.value).toUpperCase());
    isValid = obj == undefined ? false : true;
    return isValid;
}

function checkLocalAltAeroIsValid(altAeroId, error) {
    var isValid = true;
    var aeroElement = document.getElementById(altAeroId);
    if(aeroElement.value == "") return isValid; 
    return isValid;
}

/*
* Contrôle la validité d'une hélisation sans indicateur d'emplacement
*/
function checkHelistationWithoutOACIValidity(value) {
	 var patternHelistation = /^(LF|NW|FM|SO|NT|TF|NL)[0-9]{3}$/i;
	 var patternHelistationLegacy = /^([A-Z]{2}[0-9]{1,4}|[A-Z]{3}[0-9]{1,3})$/i;
	 return patternHelistation.test(value) || patternHelistationLegacy.test(value);
}

/*
* Check if the given object contains an Heliport icao code
* props, the properties of the function
*/
function validateIsNotAnHeliport(props) {
    var aerodromeValue = props.aerodrome.value;
    var aerodromeId = props.aerodrome.id;
    var allowedId = /^id_aero1$/i;
    var notAllowedClass = /(meteo)/i;
    if (aerodromeValue == "") {
        return true;
    }

    if(allowedId.test(aerodromeId) && props.aerodrome.className.match(notAllowedClass) == null){
        return true;
    }

    var regex = /^([a-z]{2,3}[0-9]+)?$/i;
    var isICAOCodeValid = !regex.test(aerodromeValue);

    return isICAOCodeValid;
}

function cleanError() {
    var select = document.getElementById("id_modalError");
    select.innerHTML = "";
}

function cleanErrorAndRedirect() {
    var select = document.getElementById("id_modalError");
    select.innerHTML = "";
    var reg = /(\/[a-z]+.html.*)$/
    var redirectTo = window.location.href.replace(reg.exec(window.location.href)[0], "/homepage.html")
    document.location.href=redirectTo;
}

function showErrorModal(xhr) {
    cleanError();
    select = document.getElementById('id_modalError');
    var xhrResponseJsonMessage = xhr.responseJSON["status.message"]
    var opt = document.createElement('span');
    opt.value = 0;
    opt.innerHTML = xhrResponseJsonMessage;
    opt.id = "id_modalError_msg";

    modalBtnDiv = document.getElementById('id_modal_error_footer');
    if (!modalBtnDiv.innerHTML == "") {
        modalBtnDiv.innerHTML = "";
    }
    var btn = document.createElement('button');
    btn.setAttribute("type", "button");
    btn.setAttribute("class", "btn btn-secondary btn-sm");
    btn.setAttribute("data-dismiss", "modal");
    btn.setAttribute('aria-label', "Close");

    if(xhrResponseJsonMessage.includes('refresh')){
        opt.innerHTML = JSON.parse(xhrResponseJsonMessage).message;
        btn.setAttribute("onclick", "cleanErrorAndRedirect()");
    }

    btn.innerHTML = titleFermer;
    modalBtnDiv.appendChild(btn);
    select.appendChild(opt);
    $('#modalError').modal('show');
    $("#btn_valid_send").removeAttr('disabled');
}
