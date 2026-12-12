var saveAerodromeDatas = new Array();

$(document).ready(function() {

    $(document).on('click', '#id_button_add_FIR', function(e) {
        checkFirList();
    });

})

function toggleErrorMessage(error, isValid, field) {

     var element = document.getElementById(error);
     if (element){
        element.style.display = isValid ? 'none' : 'block';
     }

     if (!isValid){
     WB.navigator.scrollToError(element);
     }

     $(field).addClass(isValid ? '' : 'has-error');
     $(field).removeClass(isValid ? 'has-error' : '');
     $(field).removeClass(isValid ? 'is-invalid' : '');
}

function verifDataNotamAerodrome() {
	var emptyAltAero = checkEmptyAltAeroList("#id_aero_list");
	if(emptyAltAero.state){
    	WB.navigator.scrollToError(document.getElementById(emptyAltAero.aeroInError[0]))
    	emptyAltAero.aeroInError.map(function(fieldId){
    		document.getElementById(fieldId).style.display = "block" 
    		addErrorField("#id"+ fieldId.split("id")[2])
    	})
    }
	
    var isAeroListeNameValid = checkAeroListIsValid("prepa_notam_aeroNotValid")
    var isDurationValid = checkDurationTimeFormat('id_durationTime_notam_fir_search_val', 'prepa_durationTimeError');
    var dateTime = checkDate();
    var vfrIfrChecked = checkVfrIfrError();

    if(isDurationValid && isAeroListeNameValid && dateTime && vfrIfrChecked && !emptyAltAero.state) {
        setNotamAerodromeResultValues();
        return true;
    }
    return false;
}

function verifDataNotamRouteEtroite() {
    var returnval = false;
    var isValid = true;
    waypoints_array = new Array;
    var depField = document.getElementById('id_aerodep_notam_val');
    var destField = document.getElementById('id_aerodest_notam_val')
    if(location.pathname.indexOf('not'))
    
    var vfrIfrChecked = checkVfrIfrError();
    var isCouloirValid = checkCouloirError();
    var isRayonValid = checkRayonError();
    var isPlafondValid = checkPlafondError();
    var plafondCoherence = checkPlafondCoherenceError();
    var isPlancherValid = checkPlancherError();
    var durationFieldId = location.pathname.indexOf('notamsearchroute.html')>-1 ?  "id_durationTime_notam_fir_route_val": "notam_durationTime_route_value"
    var isDurationFormatValid = checkDurationTimeFormat(durationFieldId, "prepa_durationTimeError");
    var aerodegFormat = checkAeroListNavIsValid("prepa_notam_aeroNotValid");
    var aeroIntegrite = checkAeroNavIntegrite();
    var isDestValid = checkOACIValidity('oaci_error_notam_dest', destField);
    var waypointsFormat = checkWaypointsFormat();
    var isDepValid = checkOACIValidity('oaci_error_notam_departure', depField);
    var dateTime = checkDate();
    var isDestDifferentThanDep = isAerodepWithAerodestValid(destField);
    var emptyAltAero = checkEmptyAltAeroList();
    
     if(emptyAltAero.state){
    	WB.navigator.scrollToError(document.getElementById(emptyAltAero.aeroInError[0]))
    	emptyAltAero.aeroInError.map(function(fieldId){
    		document.getElementById(fieldId).style.display = "block" 
    		addErrorField("#id"+ fieldId.split("id")[2])
    	})
    }
    
    if(!aeroIntegrite.state){
    	WB.navigator.scrollToError(aeroIntegrite.aeroInError[0])
    }
    
    if(!isDestDifferentThanDep){
    	WB.navigator.scrollToError(destField)
    }

    if (isDepValid && isDestValid) {
        var isAeordepWithAerodestValid = isAerodepWithAerodestValid(document.getElementById('id_aerodep_notam_val'));
    }
    if (isDepValid && isDestValid && isDurationFormatValid && waypointsFormat && isRayonValid
        && isCouloirValid && isPlafondValid && isPlancherValid && plafondCoherence && dateTime && vfrIfrChecked && aerodegFormat && aeroIntegrite.state && isAeordepWithAerodestValid) {
        var listeAero = document.querySelectorAll('#id_aero_nav_list .input-group > input');
        setNotamRouteEtroiteValues();
        returnval = true;
    }

    if (returnval == false){
        cleanError();
    }

    return returnval;
}


function setNotamRouteEtroiteValues() {
    notam_flight_rules_value = '';
    departureDate_value = document.getElementById('id_departureDate_val').value;
    departureTime_value = document.getElementById('id_departureTime_val').value;
    aerodep_value = document.getElementById('id_aerodep_notam_val').value.toUpperCase();
    aerodest_value = document.getElementById('id_aerodest_notam_val').value.toUpperCase();
    notam_durationTime_route_value = document.getElementById('id_durationTime_notam_fir_route_val').value;
    notam_flight_level_lower_value = document.getElementById('id_flight_level_lower_val').value;
    notam_flight_level_upper_value = document.getElementById('id_flight_level_upper_val').value;

    document.querySelectorAll("#id_notam_rule_checkbox > input:checked").forEach(function(checked) {
        notam_flight_rules_value += checked.value;
    });

    degaList = new Array;
    var listeAero = document.querySelectorAll('#id_aero_nav_list .input-group > input');
    Object.keys(listeAero).forEach(function(key) {
        degaList.push((listeAero[key].value).toUpperCase());
    })

    notam_cylinder_radius_value = document.getElementById('id_cylinder_radius_valN').value;
    notam_couloir_value = document.getElementById('id_notam_couloir_val').value;

}

function getNotamRouteEtroiteDatas() {
    sofiaDateTime.initDateTimePicker();

    switch(notam_flight_rules_value) {
        case 'V':
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', false);
            break;
        case 'I':
            $('#id_notam_ifr').prop('checked', true);
            $('#id_notam_vfr').prop('checked',false);
            break;
        default:
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', true);
    }

    document.getElementById('id_durationTime_notam_fir_route_val').value = notam_durationTime_route_value;
    document.getElementById('id_aerodep_notam_val').value = aerodep_value.toUpperCase();
    document.getElementById('id_aerodest_notam_val').value = aerodest_value.toUpperCase();

    for(var i in degaList) {
        addAeroNav(degaList[i].toUpperCase());
    }

    for(var i in waypoints_array) {
        addWaypoint(waypoints_array[i].toUpperCase());
    }

    var href = window.location.pathname.split('/').pop();
    if (href == 'notamsearcharea.html') {
        element = document.getElementById('id_cylinder_radius_val');
    } else if (typeVol_value == "L") {
        element = document.getElementById('id_cylinder_radius_valL');
    } else {
        element = document.getElementById('id_cylinder_radius_valN');
    }
    element.value = notam_cylinder_radius_value;
    document.getElementById('id_notam_couloir_val').value = notam_couloir_value;
    document.getElementById('id_flight_level_lower_val').value = notam_flight_level_lower_value;
    document.getElementById('id_flight_level_upper_val').value = notam_flight_level_upper_value;
}

/*
* Notam Aérodrom formulaire: set les values à envoyer pour requête post
*/
function setNotamAerodromeResultValues() {
     notam_flight_rules_value = '';
     aeroList = new Array();

     notam_departureDate_value = document.getElementById('id_departureDate_notam_fir_val').value;
     notam_departureTime_value = document.getElementById('id_departureTime_notam_fir_val').value;
     notam_durationTime_value = document.getElementById('id_durationTime_notam_fir_search_val').value;
     document.querySelectorAll("#id_notam_type_checkbox > input:checked").forEach(function(checked) {
     notam_flight_rules_value += checked.value;
     });
     document.querySelectorAll('#id_aero_list .input-group > input').forEach(function(key) {
        if (aeroList.indexOf(key.value.toUpperCase()) === -1 ) {
            aeroList.push(key.value.toUpperCase());
        }
     })
}


// function to init aero from aeroList
function initAeroSaved(){
    for(var i in aeroList) {
        addAero(aeroList[i].toUpperCase(), true);
     }
}

function getAeroNotamDatas() {
    sofiaDateTime.initDateTimePicker();

    switch(notam_flight_rules_value) {
        case 'V':
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', false);
            break;
        case 'I':
            $('#id_notam_ifr').prop('checked', true);
            $('#id_notam_vfr').prop('checked',false);
            break;
        case '':
            $('#id_notam_ifr').prop('checked', false);
            $('#id_notam_vfr').prop('checked',false);
            break;
        default:
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', true);
    }

     document.getElementById('id_durationTime_notam_fir_search_val').value = notam_durationTime_value;

     for(var i in aeroList) {
        addAero(aeroList[i].toUpperCase(), true);
     }
}

function getAreaNotamDatas() {
     sofiaDateTime.initDateTimePicker();

    switch(notam_flight_rules_value) {
        case 'V':
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', false);
            break;
        case 'I':
            $('#id_notam_ifr').prop('checked', true);
            $('#id_notam_vfr').prop('checked',false);
            break;
        case '':
            $('#id_notam_ifr').prop('checked', false);
            $('#id_notam_vfr').prop('checked',false);
            break;
        default:
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', true);
    }

    document.getElementById('id_durationTime_notam_fir_search_val').value = notam_durationTime_value;
    document.getElementById("id_flight_level_lower_val").value = notam_flight_level_lower_value;
    document.getElementById("id_flight_level_upper_val").value = notam_flight_level_upper_value;
    document.getElementById("id_cylinder_radius_val").value = notam_cylinder_radius_value;
    document.getElementById("id_cylinder_center_latitude_val").value = notam_cylinder_center_latitude_value.toUpperCase();
    document.getElementById("id_cylinder_center_longitude_val").value = notam_cylinder_center_longitude_value.toUpperCase();

}

function getPrepavolDatas() {
    //dateUTC = dateTrajetUTC;
    switch(typeVol_value){
        case 'LA':
        case 'L':
            $('#id_flightlocal').prop('checked',true);
            $('#id_flightlocal')[0].parentElement.classList.add("active");
            $('#id_flightnav')[0].parentElement.classList.remove("active");
            $('#id_localFlightFields').show();
            $('#id_navigationFlightFields').hide();

            $('.initial-show').addClass('d-none');
            $('.on-navigation-show').removeClass('d-none');

            document.getElementById("id_aerodeplocal_val").value = aerodep_trajet_value;
            for(var i in degaList) {
                addAeroNav(degaList[i].toUpperCase());
                if (!checkAeroAlt("id_aerodeplocal_val", "id_aeronav"+ (parseInt(i) + 1))) {
					addErrorField('#prepa_errorIntegriteDagtid_aeronav' + (parseInt(i) + 1));
                    document.getElementById('prepa_errorIntegriteDagtid_aeronav' + (parseInt(i) + 1)).style.display = "block";
				}
            }
            typeVol_value = 'L';
            break;
        case 'NA':
        case 'N':
            $('#id_flightnav').prop('checked',true);
            $('#id_flightlocal')[0].parentElement.classList.remove("active");
            $('#id_flightnav')[0].parentElement.classList.add("active");
            $('#id_localFlightFields').hide();

            $('.initial-show').addClass('d-none');
            $('.on-navigation-show').removeClass('d-none');

            document.getElementById("id_aerodep_val").value = aerodep_trajet_value;
            document.getElementById("id_aerodest_val").value = aerodest_trajet_value;
            for(var i in degaList) {
                addAeroNav(degaList[i].toUpperCase());
                if (!checkAeroAlt("id_aerodep_val", "id_aeronav"+ (parseInt(i) + 1)) 
                	|| !checkAeroAlt("id_aerodest_val", "id_aeronav"+ (parseInt(i) + 1))) {
					addErrorField('#prepa_errorIntegriteDagtid_aeronav' + (parseInt(i) + 1));
                    document.getElementById('prepa_errorIntegriteDagtid_aeronav' + (parseInt(i) + 1)).style.display = "block";
				}
            }
            typeVol_value = 'N';
            break;
    }

    for(var i in waypoints_trajet_array) {
        addWaypoint(waypoints_trajet_array[i].toUpperCase());
    }

    //var dateTime = getUTCDateFromDateTime(departureDate_trajet_value, departureTime_trajet_value);

}

function getAreaFirNotamDatas() {
    sofiaDateTime.initDateTimePicker();

    switch(notam_flight_rules_value) {
        case 'V':
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', false);
            break;
        case 'I':
            $('#id_notam_ifr').prop('checked', true);
            $('#id_notam_vfr').prop('checked',false);
            break;
        default:
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', true);
    }

     document.getElementById('id_durationTime_notam_fir_search_val').value = notam_durationTime_value;
     document.getElementById('id_flight_level_lower_val').value = notam_flight_level_lower_value;
     document.getElementById('id_flight_level_upper_val').value = notam_flight_level_upper_value;

     for(var i in firList) {
        addFir(firList[i].toUpperCase());
     }
}

function saveAeroDatas() {
    var notamAeroDatas = new Array();
    notamAeroDatas.push(sofiaDateTime.getUTCSofiaDate(), sofiaDateTime.getUTCSofiaTime(), notam_durationTime_value, notam_flight_rules_value, aeroList);
}

function checkNotamAeroTimeFormat() {
    var time = document.getElementById('id_departureTime_notam_fir_val');
    var isValid = time.value === '' ? false : true;
    toggleErrorMessage('prepa_departureTimeError', isValid, time.parentElement);
    return isValid;
}

function checkDurationTimeFormat(id, errorId) {
    var duration = document.getElementById(id);
    var regex = /^(?!0000)(([0-8][0-9]|9[0-5])[0-5][0-9])|9600$/;
    var isValid = regex.test(duration.value);
    toggleErrorMessage(errorId, isValid, duration.parentElement);
    return isValid;
}

/*
*facto
*/
function checkTypeCheckboxes(elem, errorId) {
    var checked = elem.querySelectorAll(".form-check > input:checked");
    var isValid = checked.length == 0 ? false : true;
    toggleErrorMessage(errorId, isValid, checked.parentElement);
    return isValid;
}

/*
*facto
*/
function checkList(id, errorId) {
    var list = document.querySelectorAll('#'+id+' .input-group > input');
    var isValid = list.length == 0 ? false : true;
    toggleErrorMessage(errorId, isValid);
    return isValid;
}
/*
*facto
*/
function checkRayonError() {
    var href = window.location.pathname.split('/').pop();
    var element;
    var regex;
    var maxValue;
    var errorMessage;

    if (href == 'notamsearcharea.html') {
        element = document.getElementById('id_cylinder_radius_val');
        regex = /^[0-9]{1,3}$/i;
        maxValue = '999';
        errorMessage = 'prepa_rayonError_cylindre';
    } else if (typeVol_value == "L") {
        element = document.getElementById('id_cylinder_radius_valL');
        regex = /^[0-9]{1,3}$/i;
        maxValue = '999';
        errorMessage = 'prepa_rayonError_cylindre';
    } else if ( href == "notamsearchroute.html") {
              element = document.getElementById('id_cylinder_radius_valN');
              regex = /^[0-9]{1,2}$/i;
              maxValue = '45';
              errorMessage = 'prepa_rayonError';
    } else {
        element = document.getElementById('id_cylinder_radius_valN');
        regex = /^[0-9]{1,2}$/i;
        maxValue = '45';
        errorMessage = 'prepa_rayonError';
    }

    if (element.value === '0' || element.value === '00' || element.value === '000' || element.value < 0) {
        toggleErrorMessage(errorMessage,  true, element.parentElement);
        toggleErrorMessage('prepa_rayonErrorZero',  false, element.parentElement);
        return false;
    }

    if(parseInt(element.value) > parseInt(maxValue)){
        toggleErrorMessage('prepa_rayonErrorZero',  true, element.parentElement);
        toggleErrorMessage(errorMessage,  false, element.parentElement);
        return false;
    }

    toggleErrorMessage('prepa_rayonErrorZero',  true, element.parentElement);
    toggleErrorMessage(errorMessage,  regex.test(element.value), element.parentElement);
    return regex.test(element.value);

}

function checkVfrIfrError() {
    if ($('#id_notam_ifr').prop("checked")==true || $('#id_notam_vfr').prop("checked")==true){
        return true;
    } else {
        toggleErrorMessage("prepa_vfrIfrError", false, document.getElementById("id_notam_rule_checkbox"));
        return false;
    }
}

 /*
 * Vérif format couloir utilisé dans prépavol trajet et dans autre route étroite
 */
function checkCouloirFormat(id, errorId) {
    var element = document.getElementById(id);
    var regex = /^[0-9]{1,2}$/i;
    toggleErrorMessage(errorId,  regex.test(element.value), element.parentElement);
    return regex.test(element.value);
}

/*
 *facto
 */
function checkFirNameIsValid(fir, errorId) {
    var errorId = 'oaci_error_notam_departure';

    var isValid = fir.value === ''? false: true;
    if(!fir.className.includes('has-error') && !isValid) {
         var divError = document.createElement('div');
         divError.className = 'invalid-feedback';
         divError.id = errorId + fir.id;
         divError.innerHTML = errorAeroName;

         $('#'+fir.id).addClass('has-error');
         $('#'+fir.id).parent().addClass('has-error');

         $('#'+fir.id).parent().after(divError);
         document.getElementById(errorId+fir.id).style.display = 'block';
    }

    if(isValid) {
          $('#'+fir.id).removeClass('has-error');
          $('#'+fir.id).parent().removeClass('has-error');
          $('#'+errorId+fir.id).remove();
        }
    return isValid;
}

/*
 *facto
 */

function checkFirList() {
    var listeFir = document.querySelectorAll('#id_fir_list .input-group > input');
    var isValid = listeFir.length == 0 ? false : true;
    toggleErrorMessage('prepa_notam_firListError', isValid);
    return isValid;
}

function checkFirListIsValid() {
    var isValid = true;
    var listeFir = document.querySelectorAll('#id_fir_list .input-group > input');
        Object.keys(listeFir).forEach(function(key) {
            if(listeFir[key].value === '') {
                isValid = checkFirNameFormatFir(listeFir[key]);
            }
            else if(listeFir[key].className.includes('has-error')) {
                isValid = false;
            }
        })
        return isValid;
}

/*
* Notam autre trajet route étroite gestion erreur
*/
function checkAerodepFormatRoute(val) {
    var aerodep = document.getElementById('id_aerodep_notam_val');
    var idError = 'prepa_aerodepError';

    isValid = aerodep.value === ''? false : true;
    toggleErrorMessage(idError, isValid, aerodep.parentElement);
    return isValid;
}

function checkAerodestFormatRoute() {
    var aerodest = document.getElementById('id_aerodest_val');
    var idError = 'prepa_aerodestError';
    isValid = aerodest.value === ''? false : true;
    toggleErrorMessage(idError, isValid, aerodest.parentElement);
    return isValid;
}

function checkPlancherError() {
    var element = document.getElementById('id_flight_level_lower_val');
    var regex = /^[0-9]{1,3}$/i;
    toggleErrorMessage('prepa_plancherError',  regex.test(element.value), element.parentElement);
    return regex.test(element.value);
}

function checkPlafondError() {
    var element = document.getElementById('id_flight_level_upper_val');
    var regex = /^[0-9]{1,3}$/i;
    toggleErrorMessage('prepa_plafondError',  regex.test(element.value), element.parentElement);
    return regex.test(element.value);
}

function checkPlafondCoherenceError() {
    var isPlafondError = document.getElementById('prepa_plafondError').style.display;
    var isPlancherError = document.getElementById('prepa_plancherError').style.display;
    var elementPlancher = document.getElementById('id_flight_level_lower_val');
    var elementPlafond = document.getElementById('id_flight_level_upper_val');
    if (isPlancherError === 'none' && isPlafondError === 'none') {
        toggleErrorMessage('prepa_plafondCoherenceError',  parseInt(elementPlancher.value) < parseInt(elementPlafond.value), elementPlafond.parentElement);
        return parseInt(elementPlancher.value) < parseInt(elementPlafond.value);
    }
    document.getElementById('prepa_plafondCoherenceError').style.display = 'none';
    return false;
}

/*
* Vérif format couloir utilisé dans prépavol trajet et dans autre route étroite
*/
function checkCouloirError() {
    var element = document.getElementById('id_notam_couloir_val');
    var regex = /^[0-9]{1,2}$/i;
    toggleErrorMessage('prepa_couloirError',  regex.test(element.value), element.parentElement);
    return regex.test(element.value);
}


/*
* check le format des waypoint utilisé pour prépavol, et route étroite
*/
function checkWaypointsFormat() {
    var conditionvalid = true;
    if(location.pathname.indexOf('notamsearchroute') > -1) {
        var waypointsinput = document.querySelectorAll('#wayPoints_list > div.input-group > input');
    }
    else if(typeVol_value === 'L') {
        var waypointsinput = document.querySelectorAll('#wayPoints_list_local > div.input-group > input');
    }
    else if(typeVol_value === 'N') {
        var waypointsinput = document.querySelectorAll('#wayPoints_list > div.input-group > input');
    }
    
    var patternCoords = /^(9000|[0-8][0-9][0-5][0-9])[NS](18000|(1[0-7]|0[0-9])[0-9][0-5][0-9])[WE]$/i;
    var patternVor = /^[A-Z]{2,5}$/i;
    var patternRelevement = /^([A-Z]{3}|[A-Z]{5})(180|(1[0-7]|0[0-9])[0-9])[0-9][0-9][0-9]$/i;

   	$('.waypoint_error').remove();
   	waypoints_array = new Array;
   	Object.keys(waypointsinput).forEach(function(key) {
    	if(!patternCoords.test(waypointsinput[key].value) 
    		&& !patternVor.test(waypointsinput[key].value)
    		&& !patternRelevement.test(waypointsinput[key].value)
    		&& !checkHelistationWithoutOACIValidity(waypointsinput[key].value)
    		&& waypointsinput[key].value != "") {

            var waypointFormatError = document.createElement('div');

            waypointFormatError.className = 'invalid-feedback waypoint_error';
            waypointFormatError.id = 'waypoint_error'+key;
            waypointFormatError.innerHTML = errorWpName;

            waypointsinput[key].parentElement.id = 'waypointinput'+key;
            var inputwaypoint = document.getElementById('waypointinput'+key);

            if ((WB.navigator.name == "Edge")) {
                 inputwaypoint.parentNode.insertBefore(waypointFormatError, inputwaypoint.nextSibling);
            } else {
                 inputwaypoint.after(waypointFormatError);
            }

            $('#waypointinput'+key).addClass('has-error');
            document.getElementById('waypoint_error'+key).style.display = 'block';

            conditionvalid = false;
            return conditionvalid;
        }
        waypoints_array.push((waypointsinput[key].value).toUpperCase());
         $('#waypointinput'+key).removeClass('has-error');
        // return true;
    });
    return conditionvalid;
}

/*
* OACI: contrôle la présence d'un code OACI valide pour les champs nécéssitant cet input
*/
function checkOACIValidity(errorId, val) {
    var obj = txtOACI.find(o => o.data === (val.value).toUpperCase() || o.value === (val.value).toUpperCase());
    isValid = obj == undefined ? false : true;
    toggleErrorMessage(errorId, isValid, val.parentElement)
    return isValid;
}

/*
* champ longitude
*/
function checkLongitudeError(id, errorId) {
    var lng = document.getElementById(id);
    var regex = /^(18000|(1[0-7]|0[0-9])[0-9][0-5][0-9])[WE]$/i;
    var isValid = regex.test(lng.value);
    toggleErrorMessage(errorId, isValid, lng.parentElement);
    return isValid;
}

/*
* champ latitude
*/
function checkLatitudeError(id, errorId) {
    var lat = document.getElementById(id);
    var regex = /^(9000|[0-8][0-9][0-5][0-9])[NS]$/i;
    var isValid = regex.test(lat.value);
    toggleErrorMessage(errorId, isValid, lat.parentElement);
    return isValid;
}

// ALT Check
// Checks if the given field is empty
function checkEmptyField(fieldId) {
	var fieldValue = document.getElementById(fieldId).value;
	return fieldValue == ""
}

// Ades - Alt1
function checkAdesAlt1(adesId) {
	if(checkEmptyField(adesId)) return true;
    var ades = document.getElementById(adesId).value.toUpperCase();
    var alt1 = document.getElementById("id_alt1")
    var alt1Value =alt1 .value.toUpperCase();
    
    var isValid = alt1Value !== ades;
    
    return isValid
}

// Ades - Alt2
function checkAdesAlt2(adesId) {
	if(checkEmptyField(adesId)) return true;
    var ades = document.getElementById(adesId).value.toUpperCase();
    var alt1 = document.getElementById("id_alt1")
    var alt1Value =alt1 .value.toUpperCase();
    var alt2 = document.getElementById("id_alt2")
    var alt2Value = alt2.value.toUpperCase();
    
  	var isValid = (alt1Value =="" ||  alt2Value !== ades &&  alt2Value !== alt1Value);
    
    return isValid
}

function checkAeroAlt(aeroId, altId) {
	var isValid = true;
    var aero = document.getElementById(aeroId).value.toUpperCase();
    var alt = document.getElementById(altId).value.toUpperCase();
    if (aero.length === 0 || alt.length === 0) return isValid;
    isValid = alt !== aero
    return isValid;
}

function checkEmptyAltAeroList(listId) {
	var selector = ' .input-group > input'
	if(typeof listId == 'undefined' ){
		selector = "#id_aero_nav_list" + selector
	} else {
		selector = listId + selector
	}
	 var isEmpty = false;
	 var isError = false;
	var aeroList = document.querySelectorAll(selector);

    var aeroInError = []
   
    if (aeroList.length == 0) {
    	return {
	    	state: isError,
	    	aeroInError: aeroInError
	    }
    }
    Object.keys(aeroList).forEach(function(key){
    	isEmpty = checkEmptyField(aeroList[key].id);
    	
    	if(isEmpty){
    		aeroInError.push("prepa_notam_aeroNotValid"+aeroList[key].id);
    		isError = true;
    	}
    })
    
    return {
    	state: isError,
    	aeroInError: aeroInError
    }
}
/**
* Checks if alternate aerodrome is not already used for departure of arrival aerodrome
**/
function checkAeroNavIntegrite() {
	var isValid = true;
    var ok = true;
    var listeAero = document.querySelectorAll('#id_aero_nav_list .input-group > input');
    var aeroInError = []
    Object.keys(listeAero).forEach(function(key) {
        if(listeAero[key].value != '') {
            if (document.getElementById("prepa_notam_aeroNotValid" + listeAero[key].id ).style.display == "none") {
                if (document.getElementById("id_aerodep_val") != null && document.getElementById("id_aerodest_val") != null) {
					isValid = checkAeroAlt("id_aerodep_val", listeAero[key].id )
						&& checkAeroAlt("id_aerodest_val", listeAero[key].id )
						&& checkAeroAlt("id_aerodeplocal_val", listeAero[key].id );
                } else if (document.getElementById("id_aerodep_notam_val") != null && document.getElementById("id_aerodest_notam_val") != null) {
                    isValid = checkAeroAlt("id_aerodep_notam_val", listeAero[key].id )
						&& checkAeroAlt("id_aerodest_notam_val", listeAero[key].id );
                }
                if (!isValid) {
                    ok = false;
                    aeroInError.push(listeAero[key])
                }
            }
        }
    })
    return {state: ok, aeroInError: aeroInError};
}

// Check time
function checkDate() {
    var now = new Date();
    var date_ = new Date();
    var langUse = sofiaDateTime.getLocalLang();
    var eobtElem;
    var eobt;
    var date;
    var isErrorDisplayed;

    if (document.getElementById('id_departureDate_val') != null) {
        eobtElem = document.getElementById('id_departureTime_val');
        date = document.getElementById('id_departureDate_val').value;
    }
    if (document.getElementById('id_departureDate_notam_fir_val') != null) {
        eobtElem = document.getElementById('id_departureTime_notam_fir_val');
        date = document.getElementById('id_departureDate_notam_fir_val').value;
    }

    if (langUse.indexOf("fr")>-1){
        date_.setUTCDate(date.substring(0, 2));
        date_.setUTCMonth(date.substring(3, 5) - 1);
        date_.setUTCFullYear(date.substring(6,10));
    } else if (langUse.indexOf("en")>-1){
       date_.setUTCDate(date.substring(8, 10));
       date_.setUTCMonth(date.substring(5, 7) - 1);
       date_.setUTCFullYear(date.substring(0,4));
   }
    eobt = eobtElem.value;
    date_.setUTCHours(eobt.substring(0, 2));
    date_.setUTCMinutes(eobt.substring(2, 4));
    date_.setUTCSeconds(0, 0);
    now.setUTCSeconds(0, 0);
    now.setUTCMinutes(now.getUTCMinutes());

    isErrorDisplayed = date_ >= now;
    toggleErrorMessage("prepa_hoursError", isErrorDisplayed, eobtElem.parentElement);
    return isErrorDisplayed;
}

/**
*   Complete form validation before sending request
*/
function validateFirForm() {
    var isTimeValid = checkDurationTimeFormat('id_durationTime_notam_fir_search_val', 'prepa_durationTimeError');
    var isLowerLevelValid = checkPlancherError();
    var isUpperLevelValid = checkPlafondError();
    var plafondCoherence = checkPlafondCoherenceError();
    var isListValid = checkList('id_fir_list', 'prepa_notam_firListError');
    if(isListValid) {
        isListValid = checkFirListNameValid();
    }

    if(isTimeValid && isLowerLevelValid && isUpperLevelValid && plafondCoherence && isListValid) {
        return true;
    }
    return false;
}


/**
*   set checkboxes as before request
*/
function checkRuleCheckboxes() {
    switch (notam_flight_rules_value) {
        case 'V':
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', false);
            break;
        case 'I':
            $('#id_notam_ifr').prop('checked', true);
            $('#id_notam_vfr').prop('checked',false);
            break;
        default:
            $('#id_notam_vfr').prop('checked',true);
            $('#id_notam_ifr').prop('checked', true);
    }

}
