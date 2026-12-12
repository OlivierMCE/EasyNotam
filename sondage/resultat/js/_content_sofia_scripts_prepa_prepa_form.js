var zone_value = coverZoneDefault;
var aircraft_select_value = -1;
var aircraft_id_value = "";
var aircraft_type_value = ""
var notam_durationTime_value = "";
var notam_totalEet_hour_value = "";
var notam_totalEet_minute_value = "";
var notam_flight_level_lower_value = "";
var notam_flight_level_upper_value = "";
var notam_cylinder_radius_value = "";
var notam_couloir_value = "";
var typeVol_value = "";
var notam_cylinder_center_latitude_value = "";
var notam_cylinder_center_longitude_value = "";
var notam_fir1_value = "";
var notam_fir2_value = "";
var notam_flight_rules_value = new Array();
var firList = new Array;
var aeroList = new Array;
var degaList = new Array;
var waypoints_array = new Array;
var route_val = false;
var departureDate_value = "";
var departureTime_value = "";
var alt1_value = "";
var alt2_value = "";

//Var for prepavol page
var aerodep_trajet_value = "";
var aerodest_trajet_value = "";
var alt1_trajet_value = "";
var alt2_trajet_value = "";
var waypoints_trajet_array = new Array;
var dateTrajetUTC;

var compteur = 0;
var flight_record = false;

// Filtre Wintem
var listWintem = {};
var listWintemFiltered = {};

var saveProfileHref = "";

$(document).ready(function() {

    isSendFplFromPrepaButtonAvailable();
    isSaveProfileButtonAvailable();
	var currentUser = window.textUser;
	if (currentUser != "anonymous") {
		$.ajax({
            type: 'POST',
            url: NODE_SOFIA + '/sofia',
            data: {
                ':operation': "postFlightRecordExistsOperation",
				'username': window.textUser
            },
            dataType: 'json',
            success: function(data) {
				result = data["status.message"];
				if (result == "true") {
					flight_record = true;
				}
				$("#id_flightrecord_print_button").prop('disabled', !flight_record);
			},
            error: function(){},
            async:true
    	});
	}

    document.querySelectorAll('.maj').forEach(function(input) {
        input.setAttribute("style","text-transform: uppercase;")
    })

    if (location.pathname.indexOf("notamform") == -1 && location.pathname.indexOf("notamroute") == -1
    && location.pathname.indexOf("notamfir") == -1 && location.pathname.indexOf("notamsearchfir") == -1
    && location.pathname.indexOf("notamarea") == -1 && location.pathname.indexOf("notamsearcharea") == -1
    && location.pathname.indexOf("notamsearchroute") == -1 ){
        compteur = 0;
    }
    $('#localType').hide();
	connexionUser();

    $(document).on( 'change', '#typeVol_prep', function( e ) {
        typeVol_value = document.querySelector("#typeVol_prep input:checked").value;
        handleTypeVol(typeVol_value);
    });

    $(document).on( 'dp.change', '#id_departureDate', function( e ) {
        departureDate_value = document.getElementById("id_departureDate_val").value;
    });

    $(document).on( 'dp.hide', '#id_departureDate', function( e ) {
        //dateUTC = getDateTimeUTC("id_departureDate_val","id_departureTime_val");
    });

    $(document).on( 'dp.change', '#id_departureTime', function( e ) {
        departureTime_value = document.getElementById("id_departureTime_val").value;
    });

    $(document).on( 'dp.hide', '#id_departureTime', function( e ) {
        //dateUTC = getDateTimeUTC("id_departureDate_val","id_departureTime_val");
    });

    $(document).on('click', '#id_departureTime_notam_fir_val', function(e) {
        $('#timeNotam_btn').click();
    });

    $( document).on( 'blur', '#id_aerodep_val', function( e ) {
        aerodep_value = document.getElementById("id_aerodep_val").value.toUpperCase();
    });

    $(document).on( 'blur', '#id_aerodest_val', function( e ) {
        aerodest_value = document.getElementById("id_aerodest_val").value.toUpperCase();
    });

    $(document).on( 'blur', '#id_aerodeplocal_val', function( e ) {
        aerodep_value = document.getElementById("id_aerodeplocal_val").value.toUpperCase();	
        aerodest_value = aerodep_value;
    });


    $(document).on('click', '#id_departureDate_val', function(e) {
        $('#cal_btn').click();
    });

    $(document).on('click', '#id_departureTime_val', function(e) {
         $('#time_btn').click();
    });

    $(document).on('click', '#id_departureDate_notam_fir_val', function(e) {
        $('#cal_aero_btn').click();
    });

    $(document).on('click', '#id_departureTime_notam_fir_val', function(e) {
         $('#time_aero_btn').click();
    });

    $(document).on( 'change', '#id_flightLevel_prep', function( e ) {
        level_unit_value = document.querySelector("#id_flightLevel_prep input:checked").value;
    });

    $(document).on( 'change', '#id_createPlnForm_level_val', function( e ) {
        level_value = document.getElementById("id_createPlnForm_level_val").value;
    });

    $(document).on( 'change', '#id_totalEet_hour_prep', function( e ) {
        totalEet_hour_value = document.getElementById("id_totalEet_hour_prep").value;
    });

    $(document).on( 'change', '#id_totalEet_minute_prep', function( e ) {
        totalEet_minute_value = document.getElementById("id_totalEet_minute_prep").value;
    });

    $(document).on( 'click', '#labelVolNavigation', function( e ) {
        $('.initial-show').addClass('d-none');
        $('#id_obli').removeClass('d-none');
        $('.on-navigation-show').removeClass('d-none');
    });

    $(document).on( 'click', '#labelVolLocal', function( e ) {
        $('.initial-show').addClass('d-none');
        $('#id_obli').addClass('d-none');
        $('.on-navigation-show').removeClass('d-none');
    });

    $(document).on( 'dp.change', '#id_departureDate', function( e ) {
        checkDateFormat();
        checkDate();
    });

    $(document).on( 'dp.change', '#id_departureTime', function( e ) {
        checkTimeFormat();
        checkDate();
    });

    
    $(document).on( 'change', '#notam_durationTime_route_value', function( e ) {
    	 setDurationValue()
        checkDurationTimeFormat(e.target.id, "prepa_durationTimeError");
    });

    $(document).on( 'dp.change', '#id_departureTime_notam_fir', function( e ) {
        departureTime_value = document.getElementById("id_departureTime_notam_fir_val").value;
        checkDate();
    });

    $(document).on( 'dp.change', '#id_departureDate_notam_fir', function( e ) {
       departureDate_value = document.getElementById("id_departureDate_notam_fir_val").value;
       checkDate();
    });

    $(document).on('dp.change', '#id_durationTime_notam_fir', function (e) {
        notam_durationTime_value = document.getElementById("id_durationTime_notam_fir_val").value;
    });

    $(document).on('change', '#id_durationTime_notam_fir_route', function (e) {
        notam_durationTime_value = document.getElementById("id_durationTime_notam_fir_route_val").value;
        checkDurationTimeFormat(e.target.id, "prepa_durationTimeError");
        route_val = true;
    });

    $(document).on("change", "#id_flight_level_lower_val", function (e) {
        notam_flight_level_lower_value = document.getElementById("id_flight_level_lower_val").value;
        checkPlancherError();
        checkPlafondCoherenceError();
    });

    $(document).on("change", "#id_flight_level_upper_val", function (e) {
        compteur++;
        notam_flight_level_upper_value = document.getElementById("id_flight_level_upper_val").value;
        checkPlafondError();
        checkPlafondCoherenceError();
    });

    $(document).on("change", "#id_cylinder_center_latitude_val", function (e) {
        notam_cylinder_center_latitude_value = document.getElementById("id_cylinder_center_latitude_val").value.toUpperCase();
        checkLatitudeError('id_cylinder_center_latitude_val', 'prepa_notam_latitude_error');
    });

    $(document).on("change", "#id_cylinder_center_longitude_val", function (e) {
        notam_cylinder_center_longitude_value = document.getElementById("id_cylinder_center_longitude_val").value.toUpperCase();
        checkLongitudeError('id_cylinder_center_longitude_val', 'prepa_notam_longitude_error');
    });

    $(document).on('change', '#id_durationTime_notam_fir_search', function (e) {
        notam_durationTime_value = document.getElementById("id_durationTime_notam_fir_search_val").value;
        checkDurationTimeFormat('id_durationTime_notam_fir_search_val', 'prepa_durationTimeError');
        if (notam_durationTime_value == ""){
            notam_durationTime_value = "1200";
        }
    });

    $(document).on("change", "#id_cylinder_radius_val", function () {
        setRayonValue();
        checkRayonError();
    });

    $(document).on("change", "#id_cylinder_radius_valN", function () {
        setRayonValue();
        checkRayonError();
    });

    $(document).on("change", "#id_cylinder_radius_valL", function () {
        setRayonValue();
        checkRayonError();
    });

    $(document).on("change", "#id_notam_couloir_val", function (e) {
        notam_couloir_value = document.getElementById("id_notam_couloir_val").value;
        checkCouloirError();
    });

    $(document).on( 'change', '#id_fir1', function( e ) {
        notam_fir1_value = document.querySelector("#id_fir1").value;
    });

    $(document).on( 'change', '#id_fir2', function( e ) {
        notam_fir2_value = document.querySelector("#id_fir2").value;
    });

    $(document).on( 'change', '#id_zone', function( e ) {
        zone_value = document.querySelector("#id_zone").value;
    });

    $(document).on( 'change', '#id_notam_select_all_checkbox', function( e ) {
        if ((textUser != "anonymous") && (textUser != "") ) {
            $("#id_notamfir_flightrecord_button").removeAttr('disabled');
            $("#id_notamaero_flightrecord_button").removeAttr('disabled');
            $("#id_notamarea_flightrecord_button").removeAttr('disabled');
            $("#id_notamroute_flightrecord_button").removeAttr('disabled');
        }
    });

    $(document).on('click', "#id_notam_ifr", function(e) {
        document.getElementById("prepa_vfrIfrError").style.display = "none";
        if ($('#id_notam_ifr').prop("checked")==false && $('#id_notam_vfr').prop("checked")==false){
               document.getElementById("prepa_vfrIfrError").style.display = "block";
        }
    })

    $(document).on('click', "#id_notam_vfr", function(e) {
        document.getElementById("prepa_vfrIfrError").style.display = "none";
        if ($('#id_notam_ifr').prop("checked")==false && $('#id_notam_vfr').prop("checked")==false){
               document.getElementById("prepa_vfrIfrError").style.display = "block";
            }
    })
    //initCheckDate();

    //Init Ajax loader
    var spinnerShow = function(target) {
        if (Modernizr.smil) {
          $(target).prepend( '<div class="spinner-loader" />' );
        } else {
          $(target).prepend( '<div class="spinner-loader"><div class="c1"></div><div class="c2"></div><div class="c3"></div></div>' );
        }
    }

    window.addEventListener('popstate', function(e){
        var link = location.href+ ' #inner-target';
        spinnerShow("#aside-target");
        window.dispatchEvent(updateUUIDEvent, {"from": window.location.pathname});
        $( "#aside-target" ).load( link, function() {
            spinnerHide();
            if(link.indexOf("notamsearchroute.html")> -1 && !route_val) {
                getAeroNotamDatas();
            }
            if(link.indexOf("notamsearchroute.html")> -1 && route_val) {
                getNotamRouteEtroiteDatas();
            }
            if(link.indexOf("notamsearchaero.html")> -1) {
                getAeroNotamDatas();
            }
            if(link.indexOf("notamsearcharea.html")> -1) {
                getAreaNotamDatas();
            }
            if(link.indexOf("notamsearchfir.html")> -1) {
                getAreaFirNotamDatas();
            }
            if (link.indexOf("prepavol.html")> -1) {
                makeAircraft();
                getPrepavolDatas();
                isAerodepWithAerodestValid(document.getElementById('id_aerodep_val'));
                if(typeVol_value === 'L') {
                    document.getElementById('wayPoints_list_local').innerHTML = '';
                    $('#id_navigationFlightFields').hide();
                    $('#id_localFlightFields').show();
                }
            }

            if (link.indexOf("meteosearchopmet.html")> -1) {
                if (aeroList.length > 0){
                    initAeroSaved();
                }else{
                    addAero(false, true);
                }
            }
            if (link.indexOf("meteosearchtemsi.html")> -1) {
                var index = $("#id_zone option[value='" + zone_value + "']").index();
                $("#id_zone").get(0).selectedIndex = index;
            }
            if (link.indexOf("meteosearchwintem.html")> -1) {
                var index = $("#id_zone option[value='" + zone_value + "']").index();
                $("#id_zone").get(0).selectedIndex = index;
            }
            if (link.indexOf("meteoautre.html")> -1) {
                zone_value = 'FRANCE';
            }

            reinitValues();

            if (link.indexOf("notamform.html")>-1) {
                displayLevel(typeVol_value);
                handleRadius(typeVol_value);
                checkHalfTurn();
                sethiddenvaluesNotamRoute();
                document.getElementById("notam_durationTime_route_value").value = notam_durationTime_value;
                document.getElementById("id_cylinder_radius_valL").value = notam_cylinder_radius_value;
                document.getElementById("id_cylinder_radius_valN").value = notam_cylinder_radius_value;
                document.getElementById('id_notam_couloir_val').value = notam_couloir_value;
                document.getElementById("id_notam_vfr").checked = false;
                document.getElementById("id_notam_ifr").checked = false;
                document.getElementById("id_flight_level_lower_val").value = notam_flight_level_lower_value;
                document.getElementById("id_flight_level_upper_val").value = notam_flight_level_upper_value;

                if (notam_flight_rules_value.indexOf("V") > - 1) {
                    document.getElementById("id_notam_vfr").checked = true;
                }

                if (notam_flight_rules_value.indexOf("I") > - 1) {
                    document.getElementById("id_notam_ifr").checked = true;
                }
                
                // Display Flight profiles
             	if(action == "load") {
                	$("#onlyOnLoad").show();
                    initValSave();
                 	$("#typeVol_prep").hide();
                 	switch(typeVol_value){
    		            case 'L':
    		                $('#id_navigationFlightFields').hide();
		                    $('#id_localFlightFields').show();
		                    $('#aero_deg_surv_list').show();
    		                $('#wayPoints_list_local').hide();
    		                break;
    		            case 'N':
    		                $('#id_navigationFlightFields').show();
    		                $('#id_localFlightFields').hide();
    		                waypoints_array = listProfileReturn_value.route.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
       						aerodep_value = waypoints_array.shift();
    						aerodest_value = waypoints_array.pop();
    		            	for(var i in waypoints_array) {
    		        			addWaypoint(waypoints_array[i].toUpperCase());
    		     			}  
    		                break;
    		        }
    		        degaList = new Array;
 				    if (Object.keys(listProfileReturn_value).length > 0 && listProfileReturn_value.alt != "null")
					    degaList = listProfileReturn_value.alt.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
               		for(var i in degaList) {
           		 		addAeroNav(degaList[i].toUpperCase());
        			}
                }
            }
        isSendFplFromPrepaButtonAvailable();
        isSaveProfileButtonAvailable();
        },2000);
    });

    $(document).on( 'click', '.back-link', function( e ) {
        e.preventDefault();
        window.history.back();
    });

    $(document).on( 'click', '.ajax-link', function( e ) {
        e.preventDefault();

        var conditionvalid = true;
        var href = $( this ).attr( 'href' );
        if (href.indexOf("notamroute.html")>-1) {
       		sethiddenvaluesNotamRoute();
            if(document.getElementById('id_aerodep_notam_val') == null) {
                conditionvalid = verifDataNotamRoute();
                route_val = false;
            } else {
                conditionvalid = verifDataNotamRouteEtroite();
                route_val = true;
            }
        } else if (href.indexOf("meteoroute.html")>-1 || href.indexOf("notamform.html")>-1) {
            conditionvalid = verifDataNotamRouteprep();
            savePrepaValues();
        } else if (href.indexOf("meteoopmet.html")>-1) {
            conditionvalid = verifDataMeteoOpmet();
        } else if (href.indexOf('notamaero.html') >-1) {
			// On force la reprise de la valeur de date car celle-ci n'est parfois pas mise avec la bonne valeur (impossible de savoir pourquoi à ce jour...)
			departureDate_value = document.getElementById("id_departureDate_notam_fir_val").value;
            conditionvalid = verifDataNotamAerodrome();
        } else if (href.indexOf("notamfir.html")>-1) {
			// On force la reprise de la valeur de date car celle-ci n'est parfois pas mise avec la bonne valeur (impossible de savoir pourquoi à ce jour...)
			departureDate_value = document.getElementById("id_departureDate_notam_fir_val").value;
            conditionvalid = verifDataNotamFir();
        } else if (href.indexOf("notamarea.html") > -1) {
             conditionvalid = verifDataNotamCyl();
        } else if (href.indexOf("notamautre.html") > -1) {
            saveOther();
        } else if (href.indexOf("meteoautre.html") > -1) {
            saveOther();
        }

        if (conditionvalid == true) {
            var target ="#" + $( this ).attr( 'data-target' );
            spinnerShow(target);
            var sendDatas = {};
            window.scrollTo(0,0);
            if (href.indexOf("meteoroute.html")>-1) {
                var altArray = new Array();
				for (var i = 0; i < degaList.length; i++) {
                	altArray.push(degaList[i].toUpperCase());
                }
                var isThereWaypoints = waypoints_trajet_array.length > 0;
                sendDatas = {':operation' : 'postMeteoRoute',
                    "adep" : aerodep_value.toUpperCase(),
                    "ades" : aerodest_value.toUpperCase(),
                    "date" : sofiaDateTime.getUTCDateTimeSTD(),
                    "alt"  : altArray,
                    "width" : "45",
                    "zone" : "FRANCE",
                    "level" : "100",
                    'waypoints': isThereWaypoints,
                    'isFromSofia': "true"
                };
                sendData(sendDatas,target,href);
            } else if (href.indexOf("meteotemsi.html")>-1) {
                sendDatas = {':operation' : 'postTemsi',
                    "zone" : zone_value
                    };
                sendData(sendDatas,target,href);
            } else if (href.indexOf("meteowintem.html")>-1) {
                sendDatas = {':operation' : 'postWintem',
                    "zone" : zone_value,
                    "level" : "100"};
                sendData(sendDatas,target,href);
            } else if (href.indexOf("meteoopmet.html")>-1) {
                aeroList = Array.from(document.querySelectorAll("#id_aero_list input")).map(function(e) {
                    return e.value;
                }).filter(function (e, index, self) {
                    return e.length > 0 && self.indexOf(e) === index;
                });

                sendDatas = {':operation' : 'postOpmet',
                    "aerodromes" : aeroList, "isFromSofia": "true"
                    };
                sendData(sendDatas,target,href);

            } else if (href.indexOf("notamroute.html")>-1) {
                if (typeVol_value == "L") {

                    notam_durationTime_value = document.getElementById("notam_durationTime_route_value").value;
                    notam_flight_level_lower_value = document.getElementById("id_flight_level_lower_val").value;
                    notam_flight_level_upper_value = document.getElementById("id_flight_level_upper_val").value;
                    notam_cylinder_radius_value = document.getElementById("id_cylinder_radius_valL").value;
                    notam_couloir_value = document.getElementById('id_notam_couloir_val').value;
                    
                    var altArray = new Array();
                    for (var i = 0; i < degaList.length; i++) {
                        altArray.push(degaList[i].toUpperCase());
                    }

                    sendDatas = {
                        ":operation": "postAreaAeroPibRequest",
                        "isFromSofia":"true",
                        "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                        "duration": notam_durationTime_value,
                        "traffic": notam_flight_rules_value,
                        "fl_lower": notam_flight_level_lower_value,
                        "fl_upper": notam_flight_level_upper_value,
                        "radius": notam_cylinder_radius_value,
                        "adep": aerodep_value.toUpperCase(),
                        "width" : notam_couloir_value,
                        "aero": new Array(aerodep_value.toUpperCase()),
                        "alt": altArray,
                        "uuid": uuid
                    };
                    
                } else {

                        notam_durationTime_value = !route_val  ?
                                                   document.getElementById("notam_durationTime_route_value").value :
                                                   document.getElementById("id_durationTime_notam_fir_route_val").value;
                        notam_flight_level_lower_value = document.getElementById("id_flight_level_lower_val").value;
                        notam_flight_level_upper_value = document.getElementById("id_flight_level_upper_val").value;
                        notam_cylinder_radius_value = document.getElementById("id_cylinder_radius_valN").value;
                        notam_couloir_value = document.getElementById('id_notam_couloir_val').value;

                        var routeArray = new Array(aerodep_value.toUpperCase());
                        for (var i = 0; i < waypoints_array.length; i++) {
                        	if(waypoints_array[i] != ""){
                        		routeArray.push(waypoints_array[i].toUpperCase());	
                        	}
                        }

                        var altArray = new Array();
                        for (var i = 0; i < degaList.length; i++) {
                            altArray.push(degaList[i].toUpperCase());
                        }

                        routeArray.push(aerodest_value.toUpperCase());
                        sendDatas = {':operation' : 'postNarrowRoutePibRequest',
                            "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                            "duration": notam_durationTime_value,
                            "traffic": notam_flight_rules_value,
                            "fl_lower": notam_flight_level_lower_value,
                            "fl_upper": notam_flight_level_upper_value,
                            "width" : notam_couloir_value,
                            "radiusAD" : notam_cylinder_radius_value,
                            "route": routeArray,
                            "alt": altArray,
                            "uuid": uuid,
                            "isFromSofia": "true"
                        };
                }

                sendData(sendDatas,target,href);

            } else if (href.indexOf("notamfir.html")>-1) {

                firList = Array.from(document.querySelectorAll("#id_fir_list input")).map(function(e) {
                    return e.value;
                }).filter(function (e, index, self) {
                    return e.length > 0 && self.indexOf(e) === index;
                });

                sendDatas = {':operation': 'postAreaPibRequest',
                    "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                    "duration": notam_durationTime_value,
                    "traffic": notam_flight_rules_value,
                    "fl_lower": notam_flight_level_lower_value,
                    "fl_upper": notam_flight_level_upper_value,
                    "fir": firList,
                    "uuid": uuid,
                    "isFromSofia": "true"
                };

                sendData(sendDatas,target,href);

            } else if (href.indexOf("notamarea.html") > -1) {
                sendDatas = {
                    ":operation": "postAreaPibRequest",
                    "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                    "duration": notam_durationTime_value,
                    "traffic": notam_flight_rules_value,
                    "fl_lower": notam_flight_level_lower_value,
                    "fl_upper": notam_flight_level_upper_value,
                    "radius": notam_cylinder_radius_value,
                    "lat": notam_cylinder_center_latitude_value.toUpperCase(),
                    "long": notam_cylinder_center_longitude_value.toUpperCase(),
                    "uuid": uuid,
                    "isFromSofia": "true"
                };

                sendData(sendDatas,target,href);

            //aerosend
            } else if (href.indexOf("notamaero.html")>-1) {
                sendDatas = {':operation': 'postAeroPibRequest',
                    "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                    "duration": notam_durationTime_value,
                    "traffic": notam_flight_rules_value.toUpperCase(),
                    "aero": aeroList,
                    "uuid": uuid,
                    "isFromSofia" : "true"
                };

                saveAeroDatas();
                sendData(sendDatas,target,href);

            } else {
                load_left_area ( href, target,null )
            }

            //initCheckDate();
        }
    });


 $(document).on( 'click', '.save-link', function( e ) {
        e.preventDefault();

        var conditionvalid = true;
        var href = saveProfileHref;
    
        //pas d'erreur date sur sauvegarde   
		sofiaDateTime = new SofiaDateTime();
        sofiaDateTime.incrementDateMinutes(5);
		
		sofiaDateTime.initDateTimePicker();
		
	    if (document.getElementById('id_departureDate_val') != null) {
	    	document.getElementById('id_departureTime_val').value = sofiaDateTime.getUTCSofiaTimeHM();
	        document.getElementById('id_departureDate_val').value = sofiaDateTime.getUTCSofiaDate();
	    }
	    if (document.getElementById('id_departureDate_notam_fir_val') != null) {
	        document.getElementById('id_departureTime_notam_fir_val').value = sofiaDateTime.getUTCSofiaTimeHM();
	        document.getElementById('id_departureDate_notam_fir_val').value = sofiaDateTime.getUTCSofiaDate();
    	}
    	if (document.getElementById('id_date_prepaform') != null) {
	        document.getElementById('id_hour_prepaform').value = sofiaDateTime.getUTCSofiaTimeHM();
	        document.getElementById('id_date_prepaform').value = sofiaDateTime.getUTCSofiaDate();
    	}
 
        if (href.indexOf("notamroute.html")>-1) {
        	sethiddenvaluesNotamRoute();
            if(document.getElementById('id_aerodep_notam_val') == null) {
                conditionvalid = verifDataNotamRoute();
                route_val = false;
            } else {
                conditionvalid = verifDataNotamRouteEtroite();
                route_val = true;
            }
      
        } else if (href.indexOf('notamaero.html') >-1) {
			// On force la reprise de la valeur de date car celle-ci n'est parfois pas mise avec la bonne valeur (impossible de savoir pourquoi à ce jour...)
			departureDate_value = document.getElementById("id_departureDate_notam_fir_val").value;
            conditionvalid = verifDataNotamAerodrome();
        } else if (href.indexOf("notamfir.html")>-1) {
			// On force la reprise de la valeur de date car celle-ci n'est parfois pas mise avec la bonne valeur (impossible de savoir pourquoi à ce jour...)
			departureDate_value = document.getElementById("id_departureDate_notam_fir_val").value;
            conditionvalid = verifDataNotamFir();
        } else if (href.indexOf("notamarea.html") > -1) {
             conditionvalid = verifDataNotamCyl();
        } else if (href.indexOf("notamautre.html") > -1) {
            saveOther();
        } 

        if (conditionvalid == true) {
            var target ="#" + $( this ).attr( 'data-target' );
            spinnerShow(target);
            var sendDatas = {};
            window.scrollTo(0,0);
        	if (href.indexOf("notamroute.html")>-1) {
                if (typeVol_value == "L") {

                    notam_durationTime_value = document.getElementById("notam_durationTime_route_value").value;
                    notam_flight_level_lower_value = document.getElementById("id_flight_level_lower_val").value;
                    notam_flight_level_upper_value = document.getElementById("id_flight_level_upper_val").value;
                    notam_cylinder_radius_value = document.getElementById("id_cylinder_radius_valL").value;
                    notam_couloir_value = document.getElementById('id_notam_couloir_val').value;
                    
                    var altArray = new Array();
                    for (var i = 0; i < degaList.length; i++) {
                        altArray.push(degaList[i].toUpperCase());
                    }

                    sendDatas = {		
                        ":operation": "postAreaAeroPibSaveProfileRequest",
                        "isFromSofia":"true",
                        "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                        "duration": notam_durationTime_value,
                        "traffic": notam_flight_rules_value,
                        "fl_lower": notam_flight_level_lower_value,
                        "fl_upper": notam_flight_level_upper_value,
                        "radius": notam_cylinder_radius_value,
                        "adep": aerodep_value.toUpperCase(),
                        "width" : notam_couloir_value,
                        "aero": new Array(aerodep_value.toUpperCase()),
                        "alt": altArray,
                        "uuid": uuid,
                        "profile_id": document.getElementById("id_profile_name").value.toUpperCase(),
                        "_charset_": "UTF-8"
                    };
                    
                } else {

                        notam_durationTime_value = !route_val  ?
                                                   document.getElementById("notam_durationTime_route_value").value :
                                                   document.getElementById("id_durationTime_notam_fir_route_val").value;
                        notam_flight_level_lower_value = document.getElementById("id_flight_level_lower_val").value;
                        notam_flight_level_upper_value = document.getElementById("id_flight_level_upper_val").value;
                        notam_cylinder_radius_value = document.getElementById("id_cylinder_radius_valN").value;
                        notam_couloir_value = document.getElementById('id_notam_couloir_val').value;

                        var routeArray = new Array(aerodep_value.toUpperCase());
                        for (var i = 0; i < waypoints_array.length; i++) {
                        	if(waypoints_array[i] != ""){
                        		routeArray.push(waypoints_array[i].toUpperCase());	
                        	}
                        }

                        var altArray = new Array();
                        for (var i = 0; i < degaList.length; i++) {
                            altArray.push(degaList[i].toUpperCase());
                        }

                        routeArray.push(aerodest_value.toUpperCase());
                        sendDatas = {':operation' : 'postNarrowRoutePibSaveProfileRequest',
                            "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                            "duration": notam_durationTime_value,
                            "traffic": notam_flight_rules_value,
                            "fl_lower": notam_flight_level_lower_value,
                            "fl_upper": notam_flight_level_upper_value,
                            "width" : notam_couloir_value,
                            "radiusAD" : notam_cylinder_radius_value,
                            "route": routeArray,
                            "alt": altArray,
                            "uuid": uuid,
                            "isFromSofia": "true",
                            "profile_id": document.getElementById("id_profile_name").value.toUpperCase(),
                            "_charset_": "UTF-8"
                        };
                }

                sendData(sendDatas,target,href);

            } else if (href.indexOf("notamfir.html")>-1) {

                firList = Array.from(document.querySelectorAll("#id_fir_list input")).map(function(e) {
                    return e.value;
                }).filter(function (e, index, self) {
                    return e.length > 0 && self.indexOf(e) === index;
                });

                sendDatas = {':operation': 'postAreaPibFirSaveProfileRequest',
                    "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                    "duration": notam_durationTime_value,
                    "traffic": notam_flight_rules_value,
                    "fl_lower": notam_flight_level_lower_value,
                    "fl_upper": notam_flight_level_upper_value,
                    "fir": firList,
                    "uuid": uuid,
                    "isFromSofia": "true",
                    "profile_id": document.getElementById("id_profile_name").value.toUpperCase(),
                    "_charset_": "UTF-8"
                };

                sendData(sendDatas,target,href);

            } else if (href.indexOf("notamarea.html") > -1) {
                sendDatas = {
                    ":operation": "postAreaPibSaveProfileRequest",
                    "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                    "duration": notam_durationTime_value,
                    "traffic": notam_flight_rules_value,
                    "fl_lower": notam_flight_level_lower_value,
                    "fl_upper": notam_flight_level_upper_value,
                    "radius": notam_cylinder_radius_value,
                    "lat": notam_cylinder_center_latitude_value.toUpperCase(),
                    "long": notam_cylinder_center_longitude_value.toUpperCase(),
                    "uuid": uuid,
                    "isFromSofia": "true",
                    "profile_id": document.getElementById("id_profile_name").value.toUpperCase(),
                    "_charset_": "UTF-8"
                };

                sendData(sendDatas,target,href);

            //aerosend
            } else if (href.indexOf("notamaero.html")>-1) {
                sendDatas = {':operation': 'postAeroPibSaveProfileRequest',
                    "valid_from": sofiaDateTime.getUTCDateTimeSTD(),
                    "duration": notam_durationTime_value,
                    "traffic": notam_flight_rules_value.toUpperCase(),
                    "aero": aeroList,
                    "uuid": uuid,
                    "isFromSofia" : "true",
                    "profile_id": document.getElementById("id_profile_name").value.toUpperCase(),
                    "_charset_": "UTF-8"
                };

                saveAeroDatas();
                sendData(sendDatas,target,href);

            } else {
                load_left_area ( href, target,null )
            }

            //initCheckDate();
        }
    });

    reinitValues();

    var requete = location.search;
    var parametres = requete.split("action=");
    var action = parametres[1];
    if (action != null) {
        if (action == "dupliquer") {
            setValDuplicate(listReturn_value);
        }
        if (action == "load") {
        	reinitValues();
            setValLoad(listProfileReturn_value);
                        
            sethiddenvaluesNotamRoute();
            displayLevel(typeVol_value);
            handleRadius(typeVol_value);
            checkHalfTurn();
            
            if (location.href.indexOf("notamform.html")>-1) {
             	$("#onlyOnLoad").show();
            	initValSave();
             	$("#typeVol_prep").hide();
             	switch(typeVol_value){
		            case 'L':
		                $('#id_navigationFlightFields').hide();
		                 $('#id_localFlightFields').show();
		                 
		                 $('#aero_deg_surv_list').show();
		                   $('#wayPoints_list_local').hide();
		                 
		                break;
		            case 'N':
		                $('#id_navigationFlightFields').show();
		                $('#id_localFlightFields').hide();
		                 
		                waypoints_array = listProfileReturn_value.route.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
   						aerodep_value = waypoints_array.shift();
						aerodest_value = waypoints_array.pop();
        
		            	for(var i in waypoints_array) {
		        			addWaypoint(waypoints_array[i].toUpperCase());
		     			}  
		     			
		                break;
		        }

		        degaList = new Array;
 				if (listProfileReturn_value.alt != "null" && listProfileReturn_value.alt != undefined)
					degaList = listProfileReturn_value.alt.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');


       
           		for(var i in degaList) {
       		 		addAeroNav(degaList[i].toUpperCase());
    			}

            }
  
        }
    }

    if (userpref_value != null){
        makeAircraft();
    }

    //get if activate "print record flight" button
    $("#id_flightrecord_print_button").prop('disabled', !flight_record);

    handleRefresh(location);

});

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

function checkConnect() {
    if ((textUser == "anonymous") || (textUser == "") ) {
        $('.btn-add-folder').prop("disabled",true);
        $('.btn-print-folder').prop("disabled",true);
    } else {
        $('.btn-add-folder').prop("disabled",false);
        $('.btn-print-folder').prop("disabled",false);
    }
    if ($("#id_flightrecord_print_button") != null) {
        $("#id_flightrecord_print_button").prop('disabled', !flight_record);
    }
    	isSaveProfileButtonAvailable();
}

function initCheckDate() {
    $("#id_departureDate").on("dp.change", function(e) {
        checkDate();
    });

    $("#id_departureTime").on("dp.change", function(e) {
        checkDate();
    });

    $("#id_departureDate_notam_fir_val").on("dp.change", function(e) {
        checkDate();
    });

    $("#id_departureTime_notam_fir_val").on("dp.change", function(e) {
        checkDate();
    });
}

function saveOther() {
    if(typeVol_value === 'N') {
        aerodep_value = document.getElementById('id_aerodep_val').value.toUpperCase();
        aerodest_value = document.getElementById('id_aerodest_val').value.toUpperCase();
        weatherWPtitle = document.getElementById("weatherWPtitle");
        weatherWPmessage = document.getElementById("weatherWPmessage");

    } else if(typeVol_value === 'L') {
        aerodep_value = document.getElementById('id_aerodeplocal_val').value.toUpperCase();
        aerodest_value = document.getElementById('id_aerodeplocal_val').value.toUpperCase();
    }
    typeVol_value = typeVol_value + "A";
    savePrepaValues();
}

function setDurationValue() {
    notam_durationTime_value = document.getElementById('notam_durationTime_route_value').value;
}

function checkFlightTypeFormat() {
    var type = document.getElementById('typeVol_prep');
    if(location.pathname.indexOf('prepavol') > 1) {
        if(typeVol_value === 'N' || typeVol_value === 'L') {
            toggleErrorMessage('prepa_flightNavError', true, type);
            return true;
        }
    }

    toggleErrorMessage('prepa_flightNavError', false, type);
    return false;
}

function checkDateFormat() {
    var date = document.getElementById('id_departureDate_val');
    if(date.value == '') {
        toggleErrorMessage('prepa_departureDateError', false, date.parentElement);
        return false;
    }
    toggleErrorMessage('prepa_departureDateError', true, date.parentElement);
    return true;
}

function checkTimeFormat() {
    var time = document.getElementById('id_departureTime_val');
    if(time.value == '') {
    toggleErrorMessage('prepa_departureTimeError', false, time.parentElement);
        return false;
    }
    toggleErrorMessage('prepa_departureTimeError', true, time.parentElement);
    return true;
}

function checkAerodepFormat() {
    var aerodep = '';
    if(location.pathname.indexOf('prepavol') > 1) {
        if(typeVol_value === 'N') {
            aerodep = document.getElementById('id_aerodep_val');
            var idError = 'prepa_aerodepError';
        } else if(typeVol_value === 'L') {
            aerodep = document.getElementById('id_aerodeplocal_val');
            var idError = 'prepa_aerodepLocalError';
        }
    } else {
        aerodep = document.getElementById('id_aerodep_val');
        var idError = 'prepa_aerodepError';
    }

    var isValid1 = checkAeroNameFormatInput(aerodep, txtOACI, idError, false, false);
    var isValid2 = aerodep.value.toUpperCase() === ''? false : true;

    toggleErrorMessage(idError, isValid1 && isValid2, aerodep.parentElement);
    if (isValid1 && isValid2) {
        checkAerodepWithAerodest('id_aerodep_val', 'id_aerodest_val', 'prepa_aerodestError2', true);
    }
    return isValid1 && isValid2;
}

function checkAerodestFormat() {
    var aerodest = document.getElementById('id_aerodest_val');
    var isValid = checkAeroNameFormatInput(aerodest, txtOACI, 'prepa_aerodestError', false, false);
    if(aerodest.value == '' || !isValid) {
        toggleErrorMessage('prepa_aerodestError2', true, aerodest.parentElement);
        toggleErrorMessage('prepa_aerodestError', false, aerodest.parentElement);
        return false;
    }

    toggleErrorMessage('prepa_aerodestError', true, aerodest.parentElement);
    toggleErrorMessage('prepa_aerodestError2', true, aerodest.parentElement);
    return true;
}

function checkDegFormat(number) {
    var aerodeg = document.getElementById('id_alt' + number);

    if (aerodeg.value === '') return true;

    var obj = txtOACI.find(o => o.data === (aerodeg.value).toUpperCase());
    var isValid = obj == undefined ? false : true;

    if(!isValid) {
        return false;
    }

    return true;
}

function setLevelLowerValue() {
    notam_flight_level_lower_value = document.getElementById('id_flight_level_lower_val').value;
}

function setLevelUpperValue() {
    notam_flight_level_upper_value = document.getElementById('id_flight_level_upper_val').value;
}

function setRayonValue() {
    var href = window.location.pathname.split('/').pop();

    if (href == 'notamsearcharea.html') {
        notam_cylinder_radius_value = document.getElementById('id_cylinder_radius_val');
    } else if (typeVol_value == "L") {
        notam_cylinder_radius_value = document.getElementById('id_cylinder_radius_valL');
    } else if ( href == "notamsearchroute.html") {
        notam_cylinder_radius_value = document.getElementById('id_cylinder_radius_valN');
    } else {
        notam_cylinder_radius_value = document.getElementById('id_cylinder_radius_valN');
    }
}

function setCouloirValue() {
    notam_couloir_value = document.getElementById('id_notam_couloir_val').value;
}

function handleFlightRuleVFR(vfr) {
    document.getElementById("prepa_vfrIfrError").style.display = "none";
    var ifr = document.getElementById("id_notam_ifr");
    notam_flight_rules_value="";
    if(ifr.checked === true) {
        if(vfr.checked) {
            notam_flight_rules_value = vfr.value + ifr.value;
            return;
        } else {
            notam_flight_rules_value = ifr.value;
            return;
        }
    }

    if(vfr.checked === false) {
        document.getElementById("prepa_vfrIfrError").style.display = "block";
    } else {
        notam_flight_rules_value = vfr.value;
    }
}

function handleFlightRuleIFR(ifr) {
    document.getElementById("prepa_vfrIfrError").style.display = "none";
    var vfr = document.getElementById("id_notam_vfr");
    notam_flight_rules_value="";
    if(vfr.checked === true) {
        if(ifr.checked) {
        	notam_flight_rules_value = vfr.value + ifr.value;
            return;
        } else {
        	notam_flight_rules_value = vfr.value;
        	return;
        }
    }

    if(ifr.checked === false) {
        document.getElementById("prepa_vfrIfrError").style.display = "block";
        return;
    }
}


function handlePlafond() {
    var ifr = document.getElementById('id_notam_ifr');
    var vfr = document.getElementById('id_notam_vfr');
    var plafond = document.getElementById('id_flight_level_upper_val');

    if(compteur == 0) {
        if(ifr.checked) {
            plafond.value = upperLevelDefault;
        } else if(vfr.checked) {
             plafond.value = upperLevelDefaultLow;
        } else {
            plafond.value = upperLevelDefault;
        }
    }

    triggerEventOnInput("id_flight_level_lower_val");
}

function handleTypeVol(typeVol) {
    checkFlightTypeFormat();

    removeForeignOACIInformation();

    $('#id_aerodep_val').val('');
    $('#id_aerodeplocal_val').val('');
    if(typeVol_value === 'N') {
        aerodep = document.getElementById('id_aerodep_val');
        var idError = 'prepa_aerodepError';
    } else if(typeVol_value === 'L') {
        aerodep = document.getElementById('id_aerodeplocal_val');
        var idError = 'prepa_aerodepLocalError';
    }
    toggleErrorMessage(idError, true, aerodep.parentElement);

    $('#id_aerodest_val').val('');
    var aerodest = document.getElementById('id_aerodest_val');
    toggleErrorMessage('prepa_aerodestError', true, aerodest.parentElement);

    document.getElementById('prepa_aerodepError').style.display = 'none';
    document.getElementById('prepa_aerodestError').style.display = 'none';
    document.getElementById('prepa_aerodestError2').style.display = 'none';
    document.getElementById('prepa_aerodestInfo').style.display = 'none';
    document.getElementById('prepa_aerodepLocalError').style.display = 'none';

    aerodep_value = '';
    aerodest_value = '';
    degaList = new Array;
    waypoints_array = new Array;

    sofiaDateTime.initDateTimePicker();

	document.getElementById('id_aero_nav_list').innerHTML = '';
	document.getElementById("id_button_add_aerodrome").disabled = false;
	
    if(typeVol_value === 'L') {
        document.getElementById('wayPoints_list_local').innerHTML = '';
        $('#id_navigationFlightFields').hide();
        $('#id_localFlightFields').show();
        return;
    }
    if(typeVol_value === 'N') {
        document.getElementById('wayPoints_list').innerHTML = '';
        $('#id_localFlightFields').hide();
        $('#id_navigationFlightFields').show();
        return;
    }
}

function savePrepaValues() {
    aerodep_trajet_value = aerodep_value;
    aerodest_trajet_value = aerodest_value;
    waypoints_trajet_array = waypoints_array;
}

function reinitValues(){
    if (location.pathname.indexOf("notamform") == -1 && location.pathname.indexOf("notamroute") == -1
    && location.pathname.indexOf("notamfir") == -1 && location.pathname.indexOf("notamsearchfir") == -1
    && location.pathname.indexOf("notamarea") == -1 && location.pathname.indexOf("notamsearcharea") == -1
    && location.pathname.indexOf("notamsearchroute") == -1 ){
        compteur = 0;
    }
    SFA.OpenOverlayIP.init();

    checkConnect();

    initAeroNoZ("id_aerodep_val", "prepa_aerodepError", true, true, false);

    $(document).on( 'blur', '#id_aerodep_val', function( e ) {
        aerodep_value = document.getElementById("id_aerodep_val").value.toUpperCase();
    });

    initAeroNoZ("id_aerodeplocal_val", "prepa_aerodepLocalError", true, true, false);

    $(document).on( 'blur', '#id_aerodeplocal_val', function( e ) {
        aerodep_value = document.getElementById("id_aerodeplocal_val").value.toUpperCase();
        aerodest_value = aerodep_value.toUpperCase();
    });

    initAeroNoZ("id_aerodest_val", "prepa_aerodestError", false, true, false);

    $(document).on( 'blur', '#id_aerodest_val', function( e ) {
        aerodest_value = document.getElementById("id_aerodest_val").value.toUpperCase();
    });
    
    $(document).on("blur", "#id_aerodeplocal_val, #id_aerodest_val, #id_aerodep_val, #id_aerodest_notam_val, #id_aerodep_notam_val", function(e){ 

    	var selection = document.querySelectorAll('#id_aero_nav_list > div input'); 
    	var depField;
    	var destField = document.getElementById("id_aerodest_val");
    	
    	if(typeVol_value == "L"){
    		depField = document.getElementById('id_aerodeplocal_val');
    		destField = depField;
    	}
    	
    	if(typeVol_value == "N"){
    		depField = document.getElementById('id_aerodep_val')
    	}
    	
    	if(location.pathname.indexOf("notamsearchroute")> -1){
    		depField = document.getElementById("id_aerodep_notam_val");
    		destField = document.getElementById("id_aerodest_notam_val");
    		selection = document.querySelectorAll('#id_aero_nav_list > div input');
    	}
    	
    	selection.forEach(function(field){
    		var regex = /\d+$/;
        	var errorId = "";
    		if(field.id.search("nav") < 0){
				errorId = "createPln_errorIntegriteDagt" + field.id.slice(field.id.search(regex))
			} else {
				errorId = "prepa_errorIntegriteDagt" + field.id
			}
    		if((depField.value == field.value && depField.value != "") || (destField.value == field.value && destField.value != "")  ){
    			addErrorField(`#${field.id}`);
    			document.getElementById(errorId).style.display = "block";
    		} else {
    			removeErrorField(`#${field.id}`);
    			document.getElementById(errorId).style.display = "none";
    		}
    	})
    })
    
    initAeroNoZ("id_aero1", "prepa_notam_aeroNotValidid_aero1", false, true, false);

    initAeroNoZ("id_aerodep_notam_val", "oaci_error_notam_departure", true, true, false);

    $("#id_aerodep_notam_val").on("blur", function() {
        aerodep_value = document.getElementById("id_aerodep_notam_val").value.toUpperCase();
    });

    initAeroNoZ("id_aerodest_notam_val", "oaci_error_notam_dest", false, true, false);

    $( document ).on( 'blur', '#id_aerodest_notam_val', function( e ) {
        aerodest_value = document.getElementById("id_aerodest_notam_val").value.toUpperCase();
    });

    sofiaDateTime.initDateTimePicker();

    if( ( $('#id_aerodep_val').length ) && (location.pathname.indexOf("prepavol")>-1) ) {
        //initValSave();
    }

    if( $('#id_zone').length ) {
        var index = $("#id_zone option[value='" + zone_value + "']").index();
        $("#id_zone").get(0).selectedIndex = index;
    }

    $("#id_flightrecord_print_button").on('touchstart click', function (e) {
    	data = {
        	':operation': "FlightRecordPdf",
        };
		handleClickOnPrintButton(e,data);
    });
    sofiaDateTime.initDateTimePicker();
}

function initValSave(){
    switch(typeVol_value){
            case 'L':
                $('#id_flightlocal').prop('checked',true);
                $('#id_flightlocal')[0].parentElement.classList.add("active");
                $('#id_flightnav')[0].parentElement.classList.remove("active");
                $('#id_localFlightFields').show();
                $('#id_navigationFlightFields').hide();

                $('.initial-show').addClass('d-none');
                $('.on-navigation-show').removeClass('d-none');
                break;
            case 'N':
                $('#id_flightnav').prop('checked',true);
                $('#id_flightlocal')[0].parentElement.classList.remove("active");
                $('#id_flightnav')[0].parentElement.classList.add("active");
                $('#id_localFlightFields').hide();

                $('.initial-show').addClass('d-none');
                $('.on-navigation-show').removeClass('d-none');
                break;
        }
        sofiaDateTime.initDateTimePicker();
        $("#id_aerodep_val").val(aerodep_value.toUpperCase());
        $("#id_aerodest_val").val(aerodest_value.toUpperCase());
        $("#id_aerodeplocal_val").val(aerodep_value.toUpperCase());

        $("#id_totalEet_hour_prep").val(totalEet_hour_value);
        $("#id_totalEet_minute_prep").val(totalEet_minute_value);
}

function getNavigationData(isFlightRecord) {
     var data = {};

     switch (typeVol_value) {
         case "N": // navigation with ADEP - ADES
             var altArray = new Array();
             for (var i = 0; i < degaList.length; i++) {
                 altArray.push(degaList[i].toUpperCase());
             }
             data = {
                 'selected': getSelectedNotamId(),
                 'adep': aerodep_value,
                 'ades': aerodest_value,
                 'alt': altArray,
                 'waypoints': waypoints_array,
                 'radius': $("#id_rayon_notam").text(),
                 'corridor': $("#id_demicouloir_notam").text(),
                 'fl_lower': notam_flight_level_lower_value,
                 'fl_upper': notam_flight_level_upper_value,
                 'title': "prepa_roadnotam",
                 'duration': notam_durationTime_value,
                 'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
                 'uuid': uuid,
                 'isFromSofia': "true",
                 'isFlightRecord' : isFlightRecord
             };
			 if (isFlightRecord) {
			 	data[':operation'] = "postNarrowRoutePibPdfFlightRecordRequest";
			 } else {
				data[':operation'] = "NarrowRoutePibPdf";
			 }

             break;
         case "A": // route étroite
         case "NA":
         case "LA":
             var altArray = new Array();
             for (var i = 0; i < degaList.length; i++) {
                 altArray.push(degaList[i].toUpperCase());
             }

             data = {
                 'selected': getSelectedNotamId(),
                 'adep': aerodep_value,
                 'ades': aerodest_value,
                 'alt': altArray,
                 'waypoints': waypoints_array,
                 'radius': $("#id_rayon_notam").text(),
                 'corridor': $("#id_demicouloir_notam").text(),
                 'fl_lower': notam_flight_level_lower_value,
                 'fl_upper': notam_flight_level_upper_value,
                 'title': "prepa_notamroadnarrow",
                 'duration': notam_durationTime_value,
                 'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
                 'uuid': uuid,
                 'isFromSofia': "true",
                 'isFlightRecord' : isFlightRecord
             };
			 if (isFlightRecord) {
				data[':operation'] = "postNarrowRoutePibPdfFlightRecordRequest";
			 } else {
				data[':operation'] = "NarrowRoutePibPdf";
			 }
             break;
         case "L": // vol local
             var altArray = new Array();
             for (var i = 0; i < degaList.length; i++) {
                 altArray.push(degaList[i].toUpperCase());
             }

             data = {
                 'selected': getSelectedNotamId(),
                 'point': aerodep_value,
                 'waypoints': waypoints_array,
                 'alt': altArray,
                 'radius': $("#id_rayon_notam").text(),
                 'fl_lower': notam_flight_level_lower_value,
                 'fl_upper': notam_flight_level_upper_value,
                 'title': "prepa_roadnotam",
                 'duration': notam_durationTime_value,
                 'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
                 'aerodromes': [aerodep_value],
                 'adep': aerodep_value,
                 'uuid': uuid,
                 'isFromSofia' : "true",
                 'isFlightRecord' : isFlightRecord
             };
			 if (isFlightRecord) {
				data[':operation'] = "postAeroPibPdfFlightRecordRequest";
			 } else {
				data[':operation'] = "AeroPibPdf";
			 }
             break;
         default:
             break;
     }
     return data;
 };

function handleClickOnPrintButton(event, data) {
    event.preventDefault();
    $.ajax({
             type: 'POST',
             url: NODE_SOFIA + '/content/sofia/' + data[':operation'],
             data: data,
             success: function(){
	    	 	var getData = {
                	':operation': data[':operation'],
                    'uuid': data['uuid'],
                    'isFromSofia': "true"
             	};
	     		$.ajax({
             		type: 'GET',
             		url: NODE_SOFIA + '/content/sofia/' + getData[':operation'],
             		data: getData,
             		success: function(response, status, xhr){
	            		openedWindow = window.open(this.url);
						if (typeof InstallTrigger == 'undefined') {
							var filename = "";
    						var disposition = xhr.getResponseHeader('Content-Disposition');
    						if (disposition && disposition.indexOf('inline') !== -1) {
        						var filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        						var matches = filenameRegex.exec(disposition);
        						if (matches != null && matches[1]) { 
          							filename = matches[1].replace(/['"]/g, '');
        						}
    						}
							setTimeout(function () {
    							openedWindow.title = filename + '.pdf';
							}, 1000);
						}
					},
             		async:true
     		 	});
             },
             async:true
     });
}

function load_left_area ( href, target,jsonParse ) {
    var link = href +  ' #inner-target';
    $( target ).load( link, function() {
        spinnerHide();
        reinitValues();
        if (history.state != null) {
            if (href != history.state.page) {
                history.pushState({ page: href }, 'POST PAGINATE', href );
            }
        } else {
            history.pushState({ page: href }, 'POST PAGINATE', href );
        }
        window.scrollTo(0,0);

        if (jsonParse != null && href.indexOf("meteoroute.html")>-1) {
            if(waypoints_trajet_array.length == 0) {
                $("#weatherWaypoints").hide();
            }
            if(!jsonParse.isMetropolitan){
            	$("#temsi-section").hide();
            	$("#wintem-section").hide();
            	$("#id_zonecouv").hide();
            	$("#id_nivmap").hide();
            }
            if(jsonParse.opmet.aerodromes.length == 0){
                document.getElementById("id_opmet").nextElementSibling.style.visibility = "visible";
            };
            $("#id_meteoroute_flightrecord_button").on('click touchend', function () {
				// Avant d'ajouter au dossier de vol, on voit générer le PDF Météo route dans la BD.
				// Pour cela, on envoie d'abord une requête pour le générer 
				// et sur retour de cette requête, on envoie la requête d'ajout au dossier de vol'
	        	var data = {
               		':operation': "postMeteoRoutePdfFlightRecordRequest",
               		'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
               		'uuid': uuid,
               		'isFromSofia' : "true",
					'isFlightRecord' : "true"
           		};
   				$.ajax({
            		type: 'POST',
            		url: NODE_SOFIA + '/sofia',
            		data: data,
            		dataType: 'json',
           			success: function(data){
	                	$("#id_meteoroute_flightrecord_button").prop('disabled', true);
                    	flight_record = true;
            		},
            		error: function(error){
                		errorEAD(error.responseJSON)
            		},
            		async:false
    			});
            });
            // Link to PDF Meteo Route
            $("#id_meteoroute_print_button").on('touchstart click', function (e) {
            	var data = {
					':operation': "MeteoRoutePdf",
               		'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
               		'uuid': uuid,
               		'isFromSofia' : "true",
					'isFlightRecord' : "false"
           		};

            	handleClickOnPrintButton(e, data)
            });
            setHeadValuesMeteo("TRAJET" ,jsonParse)
            settrajetvalues(jsonParse);
        } else if (jsonParse != null && href.indexOf("meteotemsi.html")>-1) {
            // add flight plan folder
            $("#id_meteotemsi_flightrecord_button").on('click touchend', function () {
                var data = {
                    ':operation': "postTemsiWintemFlightRecordOperation",
                    'type': "TEMSI",
                    'zones': JSON.stringify(jsonParse),
                    'isFromSofia' : "true",
					'isFlightRecord' : "true"
                };

                $.ajax({
                        type: 'POST',
                        url: NODE_SOFIA + '/sofia',
                        data: data,
                        dataType: 'json',
                        success: function(data) {
                            $("#id_meteotemsi_flightrecord_button").prop('disabled', true);
                            flight_record = true;
                        },
                        error: function(error){
                            errorEAD(error.responseJSON)
                        },
                        async:true
                });
            });
            setHeadValuesMeteo("TEMSI", jsonParse);
            setTemsivalues(jsonParse);
        } else if (jsonParse != null && href.indexOf("meteowintem.html")>-1) {
            // add flight plan folder
            $("#id_meteowintem_flightrecord_button").on('click touchend', function () {
                if(!jQuery.isEmptyObject( listWintemFiltered )) {
                    var data = {
                        ':operation': "postTemsiWintemFlightRecordOperation",
                        'type': "WINTEM",
                        'zones': JSON.stringify(listWintemFiltered),
                        'isFromSofia' : "true",
						'isFlightRecord' : "true"
                    };
                } else {
                    var data = {
                        ':operation': "postTemsiWintemFlightRecordOperation",
                        'type': "WINTEM",
                        'zones': JSON.stringify(jsonParse),
                        'isFromSofia' : "true",
						'isFlightRecord' : "true"
                    };
                }

                $.ajax({
                        type: 'POST',
                        url: NODE_SOFIA + '/sofia',
                        data: data,
                        dataType: 'json',
                        success: function() {
                            $("#id_meteowintem_flightrecord_button").prop('disabled', true);
                            flight_record = true;
                        },
                        error: function(error){
                            errorEAD(error.responseJSON)
                        },
                        async:true
                });
            });
            setHeadValuesMeteo("WINTEM", jsonParse);
            setWintemvalues(jsonParse);
            listWintem = jQuery.extend(true, {}, jsonParse);
            listWintemFiltered = jQuery.extend(true, {}, listWintem);
        } else if (jsonParse != null && href.indexOf("meteoopmet.html")>-1) {
            // Ajout dossier de vol
            $("#id_meteoopmet_flightrecord_button").on('touchstart click', function (e) {
                e.preventDefault();
				// Avant d'ajouter au dossier de vol, on voit générer le PDF OPMET dans la BD.
				// Pour cela, on envoie d'abord une requête pour le générer 
				// et sur retour de cette requête, on envoie la requête d'ajout au dossier de vol'
	        	var data = {
               		':operation': "postOpmetPdfFlightRecordRequest",
               		'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
               		'uuid': uuid,
               		'isFromSofia' : "true",
					'isFlightRecord' : "true"
           		};
   				$.ajax({
            		type: 'POST',
            		url: NODE_SOFIA + '/sofia',
            		data: data,
            		dataType: 'json',
            		success: function(){
	                	$("#id_meteoopmet_flightrecord_button").prop('disabled', true);
                    	flight_record = true;
            		},
            		error: function(error){
                		errorEAD(error.responseJSON)
            		},
            		async:true
    			});
            });
            // Link to PDF OPMET
            $("#id_meteoopmet_print_button").on('touchstart click', function (e) {
	        	var data = {
					':operation': "OpmetPdf",
               		'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
               		'uuid': uuid,
               		'isFromSofia' : "true",
					'isFlightRecord' : "false"
           		};
 				handleClickOnPrintButton(e, data)
            });
            setHeadValuesMeteo("OPMET", jsonParse);
            setopmetvalues(jsonParse);
        } else if (href.indexOf("aerouser.html")>-1) {
            makeAircraftList();
        } else if (href.indexOf("prepavol.html")>-1) {

            for(var i in waypoints_array) {
                addWaypoint(waypoints_array[i].toUpperCase());
            }

            makeAircraft();
        } else if (href.indexOf("notamroute.html")>-1) {
            $("#id_notamroute_flightrecord_button").on('touchstart click ', function (e) {
                e.preventDefault();
                var pdf = null;
                // send print request for create PDF file
                $.ajax({
                        type: 'POST',
                        url: NODE_SOFIA + '/sofia',
                        data: getNavigationData("true"),
                        dataType: 'json',
                        success: function(data){
                           pdf = data["status.message"];   //get response message
                           $("#id_notamroute_flightrecord_button").prop('disabled', true);
                           flight_record = true;
                        },
                        error: function(error){
                            errorEAD(error.responseJSON)
                        },
                        async: false
                });
            });

            // Send PDF request on selected NOTAM and display the result in a new tab
            $("#id_notamroute_print_button").on('touchstart click', function (e) {
                handleClickOnPrintButton(e, getNavigationData());
            });
            displayLevelResult(typeVol_value);
            if (jsonParse != null) {
                document.getElementById('id_label_checkbox').innerHTML = document.getElementById('id_label_checkbox').innerHTML + " (" + jsonParse.nbNotams + ")";
            }

            if (typeVol_value == "L"){
                setHeadValuesNotamRoute(jsonParse);
                $("#id_notam_aerodepdes").hide().prev().hide();

                setnotamlocalvalues(jsonParse);
                select = document.getElementById('id_notam_aero_des');

                if (jsonParse != null && jsonParse.listnotams.AD != null && jsonParse.listnotams.AD.length > 0){
                    setNotamAerodromeLocal(select,jsonParse.listnotams.AD, jsonParse.snowtams);
                } else {
                    var pAeroService = document.createElement('p');
                    pAeroService.className = "mb-0 font-weight-bold";
                    pAeroService.innerHTML = "NIL";
                    select.appendChild(pAeroService);
                }
                select = document.getElementById('id_notam_aerodeg');
                $("#id_notam_aerodeg").prev().show();
                if (jsonParse != null && jsonParse.listnotams.ADDeg != null && jsonParse.listnotams.ADDeg.length > 0){

                    setNotamAeroAlt(select,jsonParse.listnotams.ADDeg, jsonParse.snowtams);
                } else {
                    var pAeroService = document.createElement('p');
                    pAeroService.className = "mb-0 font-weight-bold";
                    pAeroService.innerHTML = "NIL";
                    select.appendChild(pAeroService);
                }

            } else {
                setHeadValuesNotamRouteEtroite(jsonParse);
                document.getElementById("id_degSection").innerHTML = txt_degagSurv;
                setnotamvalues(jsonParse);
            }

            checkHalfTurnNotamRoute();

        } else if (href.indexOf("notamfir.html") > -1 ) {
            $("#id_notamfir_flightrecord_button").on("touchstart click", function (e) {
                // envoi d'une requête d'impression pour créer le PDF
                e.preventDefault();
                var pdf = null;
                $.ajax({
                        type: 'POST',
                        url: NODE_SOFIA + '/sofia',
                        data: {
                            ':operation': "postAreaPibPdfFlightRecordRequest",
                            'selected': getSelectedNotamId(),
                            'fir': firList,
                            'fl_lower': notam_flight_level_lower_value,
                            'fl_upper': notam_flight_level_upper_value,
                            'title': "prepa_NOTAMFIR",
                            'duration': notam_durationTime_value,
                            'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
                            'uuid': uuid,
                            'isFromSofia': "true",
                            'isFlightRecord' : "true"
                        },
                        dataType: 'json',
                        success: function(data){
                           pdf = data["status.message"];   //get response message
                            $("#id_notamfir_flightrecord_button").prop('disabled', true);
                            flight_record = true;
                        },
                        error: function(error){
                            errorEAD(error.responseJSON)
                        },
                        async: false // <-- attendre la réponse de la requête AJAX avant de continuer
                });
            });

            // Send PDF request on selected NOTAM and display the result in a new tab
            $("#id_notamfir_print_button").on("touchstart click", function (e) {
                var data  = {
                    ':operation': "AreaPibPdf",
                    'selected': getSelectedNotamId(),
                    'fir': firList,
                    'fl_lower': notam_flight_level_lower_value,
                    'fl_upper': notam_flight_level_upper_value,
                    'title': "prepa_NOTAMFIR",
                    'duration': notam_durationTime_value,
                    'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
                    'uuid': uuid,
                    'isFromSofia': "true"
                }
                handleClickOnPrintButton(e, data)
            });
            setHeadValuesNotam("FIR", jsonParse);
            if (jsonParse != null) {
                document.getElementById('id_label_checkbox').innerHTML = document.getElementById('id_label_checkbox').innerHTML + " (" + jsonParse.nbNotams + ")";
                setNotamFIRSortedByCodeQ(document.getElementById("id_notam_fir"),jsonParse.listnotams.FIR);
                select = document.getElementById("id_notam_aerosur");

               var select_all_cb = document.getElementById("id_notam_select_all_checkbox");
               select_all_cb.checked = true;

                // select all checkbox and make link between check or uncheck.
               select_all_cb.addEventListener("change", function() {
                   var all_cb = document.querySelectorAll("input.d-block[type=checkbox]");
                   all_cb.forEach(function (cb) {
                       cb.checked = select_all_cb.checked;
                   })
               });

                // uncheck checkbox '' allchecked'' when an another is unchecked
              var all_cb = document.querySelectorAll("input.d-block[type=checkbox]");
              all_cb.forEach(function (cb) {
                  cb.addEventListener("change", function() {
                         if (!this.checked && select_all_cb.checked) {
                             select_all_cb.checked = false;
                         } else if (this.checked && !select_all_cb.checked) {
                             var all_selected = true;
                            all_cb.forEach(function (cb) {
                                if (!cb.checked) {
                                    all_selected = false;
                                }
                            });

                            if (all_selected) {
                                select_all_cb.checked = true;
                            }
                         }
                  });
              })
            }
        } else if (href.indexOf("notamarea.html") > -1) {
           $("#id_notamarea_flightrecord_button").on("touchstart click", function (e) {
                    // envoi d'une requête d'impression pour créer le PDF
                    e.preventDefault();
                    var pdf = null;
                    $.ajax({
                        type: 'POST',
                        url: NODE_SOFIA + '/sofia',
                        data: {
                            ':operation': "postAreaPibPdfFlightRecordRequest",
                            'selected': getSelectedNotamId(),
                            'fl_lower': notam_flight_level_lower_value,
                            'fl_upper': notam_flight_level_upper_value,
                            'lat': $("#id_latitude_fir").text(),
                            'long': $("#id_longitude_fir").text(),
                            'radius': $("#id_radius_fir").text(),
                            'title': "prepa_NOTAMCYLINDER",
                            'duration': notam_durationTime_value,
                            'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
                            'uuid': uuid,
                            'isFromSofia': "true",
                            'isFlightRecord' : "true"
                        },
                        dataType: 'json',
                        success: function(data){
                           pdf = data["status.message"];   //get response message
                            $("#id_notamarea_flightrecord_button").prop('disabled', true);
                            flight_record = true;
                        },
                        error: function(error){
                            errorEAD(error.responseJSON)
                        },
                        async: false // <-- attendre la réponse de la requête AJAX avant de continuer
                    });
            });
            // Send PDF request on selected NOTAM and display the result in a new tab
           $("#id_notamarea_print_button").on('touchstart click', function (e) {
                var data = {
                   ':operation': "AreaPibPdf",
                   'selected': getSelectedNotamId(),
                   'fl_lower': notam_flight_level_lower_value,
                   'fl_upper': notam_flight_level_upper_value,
                   'lat': $("#id_latitude_fir").text(),
                   'long': $("#id_longitude_fir").text(),
                   'radius': $("#id_radius_fir").text(),
                   'title': "prepa_NOTAMCYLINDER",
                   'duration': notam_durationTime_value,
                   'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
                   'uuid': uuid,
                   'isFromSofia': "true"
               };

                handleClickOnPrintButton(e, data)
           });
           setHeadValuesNotam("AREA", jsonParse);
           if (jsonParse != null) {
                document.getElementById('id_label_checkbox').innerHTML = document.getElementById('id_label_checkbox').innerHTML + " (" + jsonParse.nbNotams + ")";
                setNotamFIRSortedByCodeQ(document.getElementById("id_notam_fir"),jsonParse.listnotams.FIR);
                select = document.getElementById("id_notam_aerosur");

               var select_all_cb = document.getElementById("id_notam_select_all_checkbox");
               select_all_cb.checked = true;

                // Selectionne toutes les checkbox et établi la liaison entre tout cocher et tout décocher.
               select_all_cb.addEventListener("change", function() {
                   var all_cb = document.querySelectorAll("input.d-block[type=checkbox]");
                   all_cb.forEach(function (cb) {
                       cb.checked = select_all_cb.checked;
                   })
               });

                // Décoche la checkbox "tout cocher" quand une des checkbox est décoché.
              var all_cb = document.querySelectorAll("input.d-block[type=checkbox]");
              all_cb.forEach(function (cb) {
                  cb.addEventListener("change", function() {
                         if (!this.checked && select_all_cb.checked) {
                             select_all_cb.checked = false;
                         } else if (this.checked && !select_all_cb.checked) {
                            var all_selected = true;
                            all_cb.forEach(function (cb) {
                            if (!cb.checked) {
                                all_selected = false;
                            }
                            });

                            if (all_selected) {
                                select_all_cb.checked = true;
                            }
                         }
                  });
              })
           }
        } else if (href.indexOf("notamaero.html")>-1) {
             $("#id_notamaero_flightrecord_button").on("touchstart click", function (e) {
                // envoi d'une requête d'impression pour créer le PDF
                e.preventDefault();
                var pdf = null;
                $.ajax({
                    type: 'POST',
                    url: NODE_SOFIA + '/sofia',
                    data: {
                        ':operation': "postAeroPibPdfFlightRecordRequest",
                        'selected': getSelectedNotamId(),
                        'aerodromes': aeroList,
                        'title': "prepa_notamaero",
                        'duration': notam_durationTime_value,
                        'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
                        'uuid': uuid,
                        'isFromSofia' : "true",
                        'isFlightRecord' : "true"
                    },
                    dataType: 'json',
                    success: function(data){
                       pdf = data["status.message"];   //get response message
                        $("#id_notamaero_flightrecord_button").prop('disabled', true);
                        flight_record = true;
                    },
                    error: function(error){
                        errorEAD(error.responseJSON)
                    },
                    async: false // <-- attendre la réponse de la requête AJAX avant de continuer
            });
        });

        // Send PDF request on selected NOTAM and display the result in a new tab
        $("#id_notamaero_print_button").on('touchstart click', function (e) {
            var data = {
               ':operation': "AeroPibPdf",
               'selected': getSelectedNotamId(),
               'aerodromes': aeroList,
               'title': "prepa_notamaero",
               'duration': notam_durationTime_value,
               'validFrom': sofiaDateTime.getUTCDateTimeSTD(),
               'uuid': uuid,
               'isFromSofia' : "true"
           };

            handleClickOnPrintButton(e, data)

        });

        setHeadValuesNotam("AERO", jsonParse);
        select = document.getElementById('id_notam_aero_des');
        if (jsonParse != null) {
            document.getElementById('id_label_checkbox').innerHTML = document.getElementById('id_label_checkbox').innerHTML + " (" + jsonParse.nbNotams + ")";
        }
        if (jsonParse != null && jsonParse.listnotams.AD != null && jsonParse.listnotams.AD.length > 0){
            setNotamAerodrome(select,jsonParse.listnotams.AD, jsonParse.snowtams);
        } else {
            var pAeroService = document.createElement('p');
            pAeroService.className = "mb-0 font-weight-bold";
            pAeroService.innerHTML = "NIL";
            select.appendChild(pAeroService);
        }
        } else if (href.indexOf("notamform.html")>-1) {
            sethiddenvaluesNotamRoute();
            displayLevel(typeVol_value);
            handleRadius(typeVol_value);
            checkHalfTurn();
        } else if (href.indexOf("meteosearchopmet.html")>-1) { // when we open meteosearchopmet.html, the system add the first input aero
            addAero(false, true);
        } else if (href.indexOf("othersatlasvacfrance.html")>-1) { // when we open meteosearchopmet.html, the system add the first input aero
            initUrlVacAerodrome();
        } else if (href.indexOf("notamsearchaero.html")>-1) { // when we open notamsearchaero.html, the system add the first input aero
        	$('#infoAerodromesModal').modal('show');
            addAero(false, true);
        } else if (href.indexOf("notamsearchfir.html")>-1) { // when we open notamsearcharea.html, the system add the first input fir and we reinitialise values
            addFir();
            compteur = 0;
            idFlightLevelUpperValIsPressKey = false;
        } else if (href.indexOf("notamsearcharea.html")>-1) { // when we open notamsearcharea.html, we reinitialise values
            compteur = 0;
            idFlightLevelUpperValIsPressKey = false;
        }
    });
}

function checkHalfTurn() {
    var waypoint = false;
    var nbWaypoints = waypoints_array.length;
    if (nbWaypoints >  0){
        var pas;
        for (pas = 0; pas < nbWaypoints; pas++) {
          if (waypoints_array[pas].length >0){
            waypoint = true;
          }
        }
    }
    if (typeVol_value == "L"){
        var el = document.getElementById('id_notam_couloir_val').parentElement.parentElement;
        if (waypoint){
            el.classList.remove("d-none");
        }else{
            el.classList.add("d-none");
        }
    }
}

function checkHalfTurnNotamRoute() {
    var waypoint = false;
    var nbWaypoints = waypoints_array.length;
    if (nbWaypoints >  0){
        var pas;
        for (pas = 0; pas < nbWaypoints; pas++) {
          if (waypoints_array[pas].length >0){
            waypoint = true;
          }
        }
    }

    if (typeVol_value == "L"){
        var el = document.getElementById('id_demicouloir_notam').parentElement;
        if (waypoint){
            el.classList.remove("d-none");
        }else{
            el.classList.add("d-none");
        }
    }
}

function getSelectedNotamId() {
    var divList = document.querySelectorAll("div.form-check");
    var selectedNotamIdList = [];

    for (var div of divList) {
        var cb = div.querySelector("input");
        if (cb.checked) {
            var id = div.querySelector("div").innerHTML;
            selectedNotamIdList.push(id);
        }
    }

    return selectedNotamIdList;
}

function setTemsivalues(valhead){

    select = document.getElementById('id_temsi');
     for (var i = 0; i < valhead.zones.length ;i++){
         var li = document.createElement('li');

         var p = document.createElement('p');
         p.className = "mb-0 font-weight-bold";
         p.innerHTML = valhead.zones[i].name;
         li.appendChild(p);

         for (var j = 0;j < valhead.zones[i].temsi.length ;j++){
             var hreftag = document.createElement('a');
             hreftag.target="_blank";
             hreftag.href = "https://aviation.meteo.fr/" + valhead.zones[i].temsi[j].link;
             hreftag.innerHTML = valhead.zones[i].temsi[j].type + "-" +
                                 valhead.zones[i].temsi[j].level + "-" +
                                 valhead.zones[i].temsi[j].zone + "-" +
                                 valhead.zones[i].temsi[j].deadline;
             li.appendChild(hreftag);
             li.appendChild(document.createElement('br'));
         }

         select.appendChild(li);
     }


}

function setWintemvalues(valhead){
    ul = document.getElementById('id_wintem');
    ul.innerHTML = "";
    for (var i = 0; i < valhead.zones.length ;i++){
        var li = document.createElement('li');

        var p = document.createElement('p');
        p.className = "mb-0 font-weight-bold";
        p.innerHTML = valhead.zones[i].name;
        li.appendChild(p);

        for (var j = 0;j < valhead.zones[i].wintem.length ;j++){
            var hreftag = document.createElement('a');
            hreftag.target="_blank";
            hreftag.href = "https://aviation.meteo.fr/" + valhead.zones[i].wintem[j].link;
            hreftag.innerHTML = valhead.zones[i].wintem[j].type + "-" +
                              valhead.zones[i].wintem[j].level + "-" +
                              valhead.zones[i].wintem[j].zone + "-" +
                              valhead.zones[i].wintem[j].deadline ;
            li.appendChild(hreftag);
            li.appendChild(document.createElement('br'));
        }

        ul.appendChild(li);
    }

    setWintemLevelsFilter(valhead);
}

function setWintemLevelsFilter(valhead) {
    var wintemLevelsFilter = [];

    valhead.zones.forEach(function(zone){
        zone.wintem.forEach(function(wintem){
            wintemLevelsFilter.push(wintem.level);
        });
    });

    wintemLevelsFilter = wintemLevelsFilter.filter(onlyUnique); // récupération des valeurs uniques
    wintemLevelsFilter = formatWintemLevelsFilter(wintemLevelsFilter); // formatage (suppr. 'FL')

    wintemLevelsFilter.forEach(function(wintemLevel){
        var option = document.createElement('option');
        option.value = wintemLevel;
        option.innerHTML = wintemLevel;

        $("#id_wintemLevels").append(option);
    })

    displayWintemLevelsFilter(); // affichage du filtre
}

function displayWintemLevelsFilter() {
    $('#id_wintemLevels').multiselect({
        disableIfEmpty: true,
        buttonClass: 'selectpicker custom-select form-control'
    }).change(function(e) {
        var wintemlevels = $(e.target).val();
        filterWintemList(wintemlevels);

        if (textUser != "anonymous" && textUser != "") {
            $("#id_meteowintem_flightrecord_button").prop('disabled', false);
        }

    });
}

function filterWintemList(wintemlevels) {
    if(wintemlevels.length == 0) { setWintemvalues(listWintem); return; }

    listWintemFiltered = jQuery.extend(true, {}, listWintem);
    wintemlevels = formatWintemLevels(wintemlevels);
    let zoneIndex = 0;

    $("#id_wintem").empty();
    listWintem.zones.forEach(function(zone){
        let li = document.createElement('li');
        let p = document.createElement('p');
        let wintemIndex = 0;

        p.className = "mb-0 font-weight-bold";
        p.innerHTML = zone.name;
        li.appendChild(p);

        listWintemFiltered.zones[zoneIndex].wintem = [];
        zone.wintem.forEach(function(wintem) {

            wintemlevels.forEach(function(wintemLevel){

                if(wintem.level == wintemLevel) {

                    var hreftag = document.createElement('a');
                    hreftag.target="_blank";
                    hreftag.href = "https://aviation.meteo.fr/" + wintem.link;
                    hreftag.innerHTML = wintem.type + "-" +
                                      wintem.level + "-" +
                                      wintem.zone + "-" +
                                      wintem.deadline ;
                    li.appendChild(hreftag);
                    li.appendChild(document.createElement('br'));

                    listWintemFiltered.zones[zoneIndex].wintem.push(wintem);
                }
            });
            wintemIndex++;
        });
        $("#id_wintem").append(li);
        zoneIndex++;
    });

}

function formatWintemLevelsFilter(wintemLevelsFilter) {
  let wintemLevelsFilterFormated= [];
  wintemLevelsFilter.forEach(function(wintemLevel){
      wintemLevel = wintemLevel.replace("FL","");
      wintemLevelsFilterFormated.push(wintemLevel);
  })
  return wintemLevelsFilterFormated;
}

function formatWintemLevels(wintemLevels) {
    let wintemLevelsFormated = [];
   wintemLevels.forEach(function(wintemLevel){
        wintemLevel = "FL" + wintemLevel;
        wintemLevelsFormated.push(wintemLevel);
   })
   return wintemLevelsFormated;
}

function keepOnlyUniqueWintem(listWintemFiltered) {

    listWintemFiltered.zones.forEach(function(zone){
        zone.wintem = zone.wintem.filter(onlyUnique);
    });

    return listWintemFiltered;
}

function onlyUnique(value, index, self) { return self.indexOf(value) === index; }

// function retrieve optmets values from Aeroweb.
function setopmetvalues(valhead){

    select = document.getElementById('id_opmet');
    for (var i = 0; i < valhead.aerodromes.length ;i++){
        var li = document.createElement('li');

        var p = document.createElement('p');
        p.className = "mb-0 font-weight-bold";
        p.innerHTML = valhead.aerodromes[i].icao + " " + valhead.aerodromes[i].name;
        li.appendChild(p);

        for (var j = 0;j < valhead.aerodromes[i].opmets.length ;j++){
            var small = document.createElement('small');
            small.className = "d-block font-weight-bold";
            small.innerHTML = valhead.aerodromes[i].opmets[j].type.toUpperCase();
            li.appendChild(small);

            var small2 = document.createElement('small');
            small2.className = "d-block";
            small2.innerHTML = valhead.aerodromes[i].opmets[j].text;
            li.appendChild(small2);
        }

        select.appendChild(li);
    }
}

// Affichage des données envoyées dans la cartouche des résultats Météo
function setHeadValuesMeteo(type, jsonParse){
    if(jsonParse == null){ return ; }

    if(type == "TRAJET"){

        // Date et Heure de production (UTC)
        $("#id_proddate").text(sofiaDateTime.getUTCSofiaDateTimeNow());

        // Date et heure de départ (UTC)
        if(jsonParse.departureDate != null) { $("#id_datedep_meteoroute").text(jsonParse.departureDate); }
        // Départ
        if(jsonParse.adep != null){ $("#id_airdep").text(jsonParse.adep); }

        // Destination
        if(jsonParse.ades != null){ $("#id_airdest").text(jsonParse.ades); }

        // Aérodromes de dégagements
        var degagHead = document.getElementById('weatherDegagt');

        if (jsonParse.alts != null) {
            var alts = jsonParse.alts;

            for(var i in alts) {
                var pdegag = document.createElement('p');
                pdegag.className = ('mb-0 mt-0 font-weight-bold');
                pdegag.innerHTML = ' ' + alts[i].toUpperCase();
                degagHead.appendChild(pdegag);
            }

        } else {
            var pdegag = document.createElement('p');
            pdegag.className = ('mb-0 mt-0 font-weight-bold');
            pdegag.innerHTML = '-';
            degagHead.appendChild(pdegag);
        }
        
        // Waypoints
        if (typeVol_value == "N") {
             var weatherT = document.getElementById("weatherWPtitle").value;
             var weatherM = document.getElementById("weatherWPmessage").value;
        }

        return;
    }

    if(type == "OPMET") {

        // Date et Heure de production (UTC)
        $("#id_dateprod_opmet").text(jsonParse.dateProd);

        // Liste des Aérodromes
        if(jsonParse.aerodromes != null){
            var aerodromes = jsonParse.aerodromes;
            var textAeroList = '';

            for (var i = 0; i < aerodromes.length; i++) {
                textAeroList += aerodromes[i].icao + ", "
            }

            textAeroList = textAeroList.substring(0, textAeroList.length - 2);
            $("#id_aerolist_opmet").text(textAeroList);
        }

        return;
    }

    if(type == "TEMSI") {

        // Date et Heure de production (UTC)
        $("#id_prodDateTemsi").text(sofiaDateTime.getUTCSofiaDateTimeNow());

        // Zone de couverture
        if(jsonParse.zones != null){ $("#id_zoneTemsi").text(jsonParse.zones[0].name); }

        return;
    }

    if(type == "WINTEM") {

        // Date et Heure de production (UTC)
        $("#id_prodDateWintem").text(sofiaDateTime.getUTCSofiaDateTimeNow());

        // Zone de couverture
        if(jsonParse.zones != null){ $("#id_zoneWintem").text(jsonParse.zones[0].name); }

        return;
    }

}

function sethiddenvaluesNotamRoute() {
	if (aerodest_value==null)
		aerodest_value = "";
	
    $('#id_date_prepaform').text(departureDate_value);
    $("#id_hour_prepaform").text(departureTime_value);
    $("#id_dep_prepaform").text(aerodep_value.toUpperCase());
    $("#id_dest_prepaform").text(aerodest_value.toUpperCase());
    $("#id_type_prepaform").text(typeVol_value.toUpperCase());
}

function displayLevel(typeVol) {
	if (document.getElementById("lower_level_block") != null) {
    	document.getElementById('lower_level_block').style.display = 'block';
    }
    if (document.getElementById("upper_level_block") != null) {
    	document.getElementById('upper_level_block').style.display = 'block';
    }
}
/**
* Handle radius field display
**/
function handleRadius(typeVol) {
    var radiusHelpElement = document.getElementById("id_radius_help");
         var inputRadiusElementL = document.getElementById("id_cylinder_radius_valL");
         var inputRadiusElementN = document.getElementById("id_cylinder_radius_valN");
         if(typeVol == "L"){
            inputRadiusElementL.maxLength = 3;
            inputRadiusElementN.style.display = "none";
            radiusHelpElement.textContent = helpPrepaCylinderRadius;
         } else if(typeVol == "N") {
            inputRadiusElementN.maxLength = 2;
            inputRadiusElementL.style.display = "none";
            radiusHelpElement.innerText = helpPrepaRadius;
         }
}

function displayLevelResult(typeVol) {
    document.getElementById('li_plancher').style.display = 'block';
    document.getElementById('li_plafond').style.display = 'block';
    if (route_val == true){
        document.getElementById('id_title_route').innerHTML = txttitreNotamRte;
    }
}


function settrajetvalues(valhead){

    setopmetvalues(valhead.opmet);
	//Check if the searched flight is metropolitan to check if the temsi and wintem have to be displayed
	if (jsonParse.isMetropolitan) {
    	setTemsivalues(valhead.temsi);
	    setWintemvalues(valhead.wintem);
	}


}

function spinnerHide() {
    $( '.spinner-loader' ).remove();
}

function modifierNotamTrajet() {
    window.history.go(-1);
    reinitValues();
}

function addWaypoint(wp){
    var isNotamTrajet = false;
    if(location.pathname.indexOf('notamsearchroute') > -1)  {
        var wayPoints = document.getElementById('wayPoints_list');
    } else {
        typeVol_value = document.querySelector("#typeVol_prep input:checked").value;
        if(typeVol_value === 'L') {
            var wayPoints = document.getElementById('wayPoints_list_local');
        } else if(typeVol_value === 'N') {
            var wayPoints = document.getElementById('wayPoints_list');
            isNotamTrajet = true;
        }
    }

    var newWaypoint = document.createElement('div');
    newWaypoint.className = 'input-group  mb-2';
    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'form-control maj';
    input.style = 'text-transform: uppercase;'
    if(wp) {
        input.value = wp;
    }
    input.addEventListener('blur',() => {
        checkWaypointsFormat();
        if(isNotamTrajet){
            isAerodepWithAerodestValid(document.getElementById('id_aerodep_val'));
        } else {
            isAerodepWithAerodestValid(document.getElementById('id_aerodep_notam_val'));
        }
    });

    var span = document.createElement('span');
    span.className = 'input-group-addon';
    span.addEventListener('click', suppWaypoint);
    span.style.cursor = "pointer";
    var spanclose = document.createElement('span')
    spanclose.className = 'icon-close';

    span.appendChild(spanclose);
    input.appendChild(span);
    newWaypoint.appendChild(input);
    newWaypoint.appendChild(span);
    wayPoints.appendChild(newWaypoint);

    isAerodepWithAerodestValid(document.getElementById('id_aerodep_val'));
    isAerodepWithAerodestValid(document.getElementById('id_aerodep_notam_val'));
}

function suppWaypoint() {
    if(typeVol_value === 'L') {
        var element = document.getElementById('wayPoints_list_local');
    } else {
        var element = document.getElementById('wayPoints_list');
    }
    element.removeChild(this.parentNode);
    checkWaypointsFormat();

    isAerodepWithAerodestValid(document.getElementById('id_aerodep_val'));
    isAerodepWithAerodestValid(document.getElementById('id_aerodep_notam_val'));
}

function cleanAllInputPrepa(){
    for (i = 0; i < $("input:text").length ; i++){
        $("input:text")[i].value = "";
    }
    if( $('#id_aerodep_val').length ) {

        sofiaDateTime.initDateTimePicker();
        $("#id_aerodep_val").val(aerodep_value.toUpperCase());
        $("#id_aerodest_val").val(aerodest_value.toUpperCase());
    }
}

function cleanError() {
     var select = document.getElementById("id_modalError");
     select.innerHTML = "";
 }

function cleanErrorWeather() {
    var select = document.getElementById("id_modalErrorWeather");
    select.innerHTML = "";
}

function cleanErrorWeatherAndRedirect() {
    cleanErrorWeather();
    var reg = /(\/[a-z]+.html.*)$/
    var redirectTo = window.location.href.replace(reg.exec(window.location.href)[0], "/homepage.html")
    document.location.href=redirectTo;
}

function cleanErrorEAD() {
     var select = document.getElementById("id_modalError");
     select.innerHTML = "";

     document.getElementById('id_close_modal_error').addEventListener('click', cleanError);

     select= document.getElementById('id_modal_error_footer');
     select.innerHTML = "";

     select = document.getElementById('modalError');
     select.style.display = "none";
     select.style.backgroundColor = "rgba(0,0,0,0)";
     select.classList.add("fade");
     spinnerHide();
 }

function verifDataMeteoOpmet(){

    var isAeroListValid = checkAeroList();

    if(isAeroListValid) {
        var isAeroListeNameValid = checkAeroListIsValid("prepa_notam_aeroNotValid");
    }

    if(isAeroListeNameValid) {
        return true;
    }

    return false;

}

function sendData(sendDatas,target,href){
    var operation = sendDatas[":operation"];
    sendDatas["operation"] = operation
    sendDatas[":operation"] = "postsaveinsessionprepa";
    sendDatas["target"] = target;
    sendDatas["href"] = href;
    sendDatas["typeVol"] = typeVol_value;
    sendDatas["departure_date"] = departureDate_value;
    sendDatas["departure_time"] = departureTime_value;
    sendDatas["lang"] = textFormatDate;
    sendDatas["routeVal"] = route_val;
    if (href.indexOf("meteo") == -1) {
    	 sendDatas["uuid"] = uuid;
    }
   

    $.ajax({
        type: "POST",
        url: NODE_SOFIA + "/sofia",
        data: sendDatas,
        dataType: "json",
        success: function(resp) {

        },
        async: true
    });
    sendDatas[":operation"] = operation;
    if (href.indexOf("meteo") > -1) {
        $.ajax({
            type: 'POST',
            url: NODE_SOFIA + '/sofia',
            data: sendDatas,
            dataType: 'json',
            success: function(data){
               var msg = data["status.message"];   //get response message
               try {
                    jsonParse = JSON.parse(msg);
               } catch (e) {
                    jsonParse = null;
               }
               if(jsonParse.message == "No content"){
            	   errorWeather(data);
               } else {
            	   load_left_area( href, target,jsonParse );
               }
            },
            error: function(data) {
                errorWeather(data);
            },
            async:true
        });
    } else {
        $.ajax({
            type: 'POST',
            url: NODE_SOFIA + '/sofia',
            data: sendDatas,
            dataType: 'json',
            success: function(data){
			if (sendDatas[":operation"] == 'postAeroPibSaveProfileRequest') {
				$('#modalSaveAero').modal('show');
			}
               var msg = data["status.message"];   //get response message
               try {
                    jsonParse = JSON.parse(msg);
               } catch (e) {
                    jsonParse = null;
               }
               load_left_area( href, target,jsonParse );
            },
            error: function(data) {
                if (data.status == 400 || data.status == 503 || data.status == 500){
                    errorEAD(data.responseJSON);
                } else {
                    errorEAD({"status.message": otherError})
                }
            },
            async:true
        });
    }
}

function errorWeather(data) {
    cleanErrorWeather();
    spinnerHide();
    select = document.getElementById('id_modalErrorWeather');
    var errorContainer = document.createElement('span');
    var btn = document.createElement('button');
    btn.setAttribute("onclick", "cleanErrorWeather()");
    errorContainer.value = 0;
    try {
        var errorMessage
        if(data["status.message"]!=null || data["status.message"]!=undefined){
        	errorMessage = JSON.parse(data["status.message"])
        	if (errorMessage.textKey == "noWeatherDataError") {
                errorContainer.innerHTML = noWeatherDataError;
            }
        } else if (data.responseJSON["status.message"] != null) {
            errorMessage = JSON.parse(data.responseJSON["status.message"]);
            if (errorMessage.textKey == "paramError") {
                errorContainer.innerHTML = paramError;
            } else if (errorMessage.textKey == "serverError") {
                errorContainer.innerHTML = serverError;
            } else if (errorMessage.cause == "refresh") {
                errorContainer.innerHTML = errorMessage.message
                btn.setAttribute("onclick", "cleanErrorWeatherAndRedirect()");
            } else {
                errorContainer.innerHTML = otherError;
            }
        } else if (data["statusText"] != null) {
            if (data["statusText"] == "Service Unavailable" || data["statusText"] == "Server Error") {
                errorContainer.innerHTML = serverError;
            }else if (errorMessage.textKey == "noWeatherDataError") {
                errorContainer.innerHTML = noWeatherDataError;
            } else {
                errorContainer.innerHTML = otherError;
            }
        } else {
            errorContainer.innerHTML = otherError;
        }
    } catch (e) {
        jsonParse = null;
        errorContainer.innerHTML = otherError;
    }

    errorContainer.id = "id_modalErrorWeather_msg";
    select.appendChild(errorContainer);

    //create the "Fermer" button in order to close the modal
    modalBtnDiv = document.getElementById('id_modal_error_footerWeather');
    if (!modalBtnDiv.innerHTML == "") {
        modalBtnDiv.innerHTML = "";
    }

    btn.setAttribute("type", "button");
    btn.setAttribute("class", "btn btn-secondary btn-sm");
    btn.setAttribute("data-dismiss", "modal");

    btn.innerHTML = titleFermer;
    modalBtnDiv.appendChild(btn);

    $('#modalErrorWeather').modal('show');
}

function errorNotam(target,href) {
    jsonParse = null;
    load_left_area( href, target,jsonParse );
    desactivate_printPDF_button(href);
}

function errorEAD(data) {
    if(data['status.message'].length > 0){
        var dataStatusMessage= data['status.message'];
        var selectedElement = document.getElementById('modalError');
        selectedElement.style.backgroundColor = "rgba(0,0,0,0)";
        selectedElement.classList.remove("fade");

        selectedElement = document.getElementById('modal-error-content');
        selectedElement.style.backgroundColor = "rgba(255, 255, 255, 1)";

        var selectedElement = document.getElementById('id_close_modal_error')
        selectedElement.addEventListener('click', cleanErrorEAD);

        selectedElement = document.getElementById('id_modalError');
        selectedElement.innerHTML = dataStatusMessage;
        var newElement = document.createElement('input');
        newElement.addEventListener('click', cleanErrorEAD);

        if(dataStatusMessage.includes('refresh')){
            selectedElement.innerHTML = JSON.parse(dataStatusMessage).message;
            selectedElement.addEventListener('click', cleanErrorAndRedirect);
            newElement.addEventListener('click', cleanErrorAndRedirect);
        }

        selectedElement = document.getElementById('id_modal_error_footer');

        newElement.setAttribute('type', 'button');
        newElement.setAttribute('value', titleFermer);
        newElement.classList.add('btn');
        newElement.classList.add('btn-secondary');
        newElement.classList.add('btn-sm');

        newElement.style.padding = "5px 10px";

        selectedElement.appendChild(newElement);

        selectedElement = document.getElementById('modalError');
        selectedElement.style.display= 'block';
        selectedElement.style.transition = "background-color 0.15s linear";
        selectedElement.style.backgroundColor = "rgba(0,0,0,0.5)";
    }
}

function errorRefresh() {
    $('#modalRefresh').modal('show');
}

function redirectRefreshClean() {
    var select = document.getElementById("id_modalRefresh");
    select.innerHTML = "";
    window.location.href= NODE_SOFIA + "/sofia/pages/prepavol.html";
}

function setTypeText() {

    var textType = '';
    switch(notam_flight_rules_value) {
        case "V":
            textType = 'VFR';
            break;
        case "I":
            textType = 'IFR';
            break;
        case "VI":
            textType = 'VFR IFR';
            break;
        default:
            textType = 'VFR IFR';
    }

    return textType;
}

// Affichage des données envoyées dans la cartouche des résultats NOTAM
function setHeadValuesNotam(type, jsonParse){
    if(type == null || jsonParse == null){ return; }

    // Date et heure de production (UTC)
    $('#id_proddate_notam_fir').text(getDateTimeFromString(jsonParse.issued));

    // Date et heure de départ (UTC)
    if(jsonParse.dateProd != null){ $("#id_startdate_notam_fir").text(jsonParse.dateProd); }

    // Durée
    if(jsonParse.duration != null) { $("#id_timeduration_notam_fir").text(jsonParse.duration); }

    // Règle de vol
    if(jsonParse.traffic != null){
        let flightRules = ""
        switch(jsonParse.traffic) {
            case "V":
                flightRules = 'VFR';
                break;
            case "I":
                flightRules = 'IFR';
                break;
            case "VI":
                flightRules = 'VFR IFR';
                break;
            default:
                flightRules = jsonParse.traffic;
        }
        $("#id_flightrules_notam_fir").text(flightRules);
    }

    // Plancher (en FL)
    if(jsonParse.lowerFl != null){ $("#id_flight_level_lower_fir").text(jsonParse.lowerFl); }

    // Plafond (en FL)
    if(jsonParse.upperFl != null){ $("#id_flight_level_upper_fir").text(jsonParse.upperFl); }

    // Liste des Aérodromes
    if(type == "AERO") {
        if(jsonParse.listnotams.AD != null){
        var notamList = jsonParse.listnotams.AD;
        var textNotamList = '';

        for (let i = 0; i < notamList.length; i++) {
            textNotamList += notamList[i].code + ", "
        }

        textNotamList = textNotamList.substring(0, textNotamList.length - 2);
        $("#id_aerolist_fir").text(textNotamList.toUpperCase());
    }
    }

    // Liste des FIR
    if(type == "FIR") {
        if(jsonParse.listFIRs != null) {
            var listFIRs = jsonParse.listFIRs;
            var textFIRList = '';

            for (var i = 0; i < listFIRs.length; i++) {
                textFIRList += listFIRs[i].code + ", "
            }

            textFIRList = textFIRList.substring(0, textFIRList.length - 2);
            $("#id_firlist_fir").text(textFIRList.toUpperCase());
        }
    }

    // Latitute, longitude, rayon
    if(type == "AREA") {
        // Latitute (degrés, minutes, orientation)
        if(jsonParse.latitude != null) { $("#id_latitude_fir").text(jsonParse.latitude); }

        // Longitude (degrés, minutes, orientation)
        if(jsonParse.longitude != null) { $("#id_longitude_fir").text(jsonParse.longitude); }

        // Rayon de la zone (NM)
        if(jsonParse.radius != null) { $("#id_radius_fir").text(jsonParse.radius); }
    }

}

// Affichage des données envoyées dans la cartouche des résultats NOTAM Route
function setHeadValuesNotamRoute(jsonParse){
    if(jsonParse == null){ return; }

    // Date de production (UTC)
    $('#id_proddate_notam').text(getDateTimeFromString(jsonParse.issued));

    // Date et heure de départ (UTC)
    if(jsonParse.dateProd != null){ $("#id_startdate_notam").text(jsonParse.dateProd); }

    // Durée
    if(jsonParse.duration != null){ $("#id_timeduration_notam").text(jsonParse.duration); }

    // Règle de vol
    if(jsonParse.traffic != null){
        let flightRules = ""
        switch(jsonParse.traffic) {
            case "V":
                flightRules = 'VFR';
                break;
            case "I":
                flightRules = 'IFR';
                break;
            case "VI":
                flightRules = 'VFR IFR';
                break;
            default:
                flightRules = jsonParse.traffic;
        }
        $("#id_flightrules_notam").text(flightRules);
    }

    // Départ
    if(jsonParse.listnotams.AD != null){ $("#id_airdep_notam").text(jsonParse.listnotams.AD[0].code); }

    // Destination
    if(jsonParse.listnotams.AD != null){ $("#id_airdes_notam").text(jsonParse.listnotams.AD[0].code); }

    // Plancher (en FL)
    if(jsonParse.lowerFl != null){ $("#id_plancher_notam").text(jsonParse.lowerFl); }

    // Plafond (en FL)
    if(jsonParse.upperFl != null){ $("#id_plafond_notam").text(jsonParse.upperFl); }

    // Rayon (en NM)
    if(jsonParse.upperFl != null){ $("#id_rayon_notam").text(jsonParse.radius); }

    // Dégagements
    if(jsonParse.listnotams.ADDeg != null ) {
        var degagementList = jsonParse.listnotams.ADDeg;
        var degagementHead = document.getElementById('id_degagt_notam');

        for(var i in degagementList) {
            let p = document.createElement('p');
            p.className = ('mb-0 mt-0 font-weight-bold');
            p.innerHTML = ' ' + degagementList[i].code.toUpperCase();
            degagementHead.appendChild(p);
        }
    }

}

// Affichage des données envoyées dans la cartouche des résultats NOTAM Route Etroite
function setHeadValuesNotamRouteEtroite(jsonParse){
    if(jsonParse == null){ return; }

    // Date de production (UTC)
    $('#id_proddate_notam').text(getDateTimeFromString(jsonParse.issued));

    // Date et heure de départ (UTC)
    if(jsonParse.dateProd != null){ $("#id_startdate_notam").text(jsonParse.dateProd); }

    // Durée
    if(jsonParse.duration != null){ $("#id_timeduration_notam").text(jsonParse.duration); }

    // Règle de vol
    if(jsonParse.traffic != null){
        let flightRules = ""
        switch(jsonParse.traffic) {
            case "V":
                flightRules = 'VFR';
                break;
            case "I":
                flightRules = 'IFR';
                break;
            case "VI":
                flightRules = 'VFR IFR';
                break;
            default:
                flightRules = jsonParse.traffic;
        }
        $("#id_flightrules_notam").text(flightRules);
    }

    // Départ
    if(jsonParse.listnotams.ADDep != null 
	   || jsonParse.listnotams.ADDepAdes != null){ 
    		$("#id_airdep_notam").text(aerodep_value); 
    }

    // Destination
    if(jsonParse.listnotams.ADDes != null
	   || jsonParse.listnotams.ADDepAdes != null) { 
    		$("#id_airdes_notam").text(aerodest_value); 
    }

    // Plancher (en FL)
    if(jsonParse.lowerFl != null){ $("#id_plancher_notam").text(jsonParse.lowerFl); }

    // Plafond (en FL)
    if(jsonParse.upperFl != null){ $("#id_plafond_notam").text(jsonParse.upperFl); }

    // Rayon (en NM)
    if(jsonParse.upperFl != null){ $("#id_rayon_notam").text(jsonParse.radius); }

    // Demi-couloir (en NM)
    if(jsonParse.upperFl != null){
        routeWidth = jsonParse.routeWidth / 2;
        $("#id_demicouloir_notam").text(routeWidth);
    }

    // Dégagements
    if(jsonParse.listnotams.ADDeg != null ) {
        let degagementList = jsonParse.listnotams.ADDeg;
        let degagementHead = document.getElementById('id_degagt_notam');

        for(var i in degagementList) {
            let p = document.createElement('p');
            p.className = ('mb-0 mt-0 font-weight-bold');
            p.innerHTML = ' ' + degagementList[i].code.toUpperCase();
            degagementHead.appendChild(p);
        }
    }

    // Points tournants
    if(jsonParse.waypoints != null ) {
        var waypointList = waypoints_array;
        var waypointsHead = document.getElementById('id_waypoints_notam');

        for(var i  in waypointList) {
            let p = document.createElement('p');
            p.className = ('mb-0 mt-0 font-weight-bold');
            p.innerHTML = ' ' + waypointList[i].toUpperCase();
            waypointsHead.appendChild(p);
        }
    }

}

function setnotamFirvalues(valhead){

    select = document.getElementById('id_notamfir');

    setNotamFirValues(select,valhead.firs);

}

function setNotamFirValues(select,valhead){
    for (var i = 0; i < valhead.length ;i++){
        var li = document.createElement('li');
        li.className = "pl-2 pr-2";

        var p = document.createElement('h3');
        //p.className = "mb-0 font-weight-bold";
        p.innerHTML = valhead[i].code;
        li.appendChild(p);

        p = document.createElement('p');
        p.className = "mt-4 font-weight-bold";
        p.innerHTML = "ROUTE";
        li.appendChild(p);

        notamFirSubValues(valhead[i].route,li);

        select.appendChild(li);

        p = document.createElement('p');
        p.className = "mt-4 font-weight-bold";
        p.innerHTML = "WARNINGS";
        li.appendChild(p);

        notamFirSubValues(valhead[i].warnings,li);

        select.appendChild(li);
    }
}

function notamFirSubValues(valhead,li){

    for (var j = 0;j < valhead.length ;j++){
        var small = document.createElement('small');
        small.className = "d-block";
        // test multilanguage
        if (valhead[j].multiLanguage.itemE.length>0){
            str = valhead[j].multiLanguage.itemE;
        }else{
            str = valhead[j].itemE;
        }
        str = str.replace(/(?:\r\n|\r|\n)/g, '<br>');
        small.innerHTML = str;
        li.appendChild(small);

        var small2 = document.createElement('small');
        small2.className = "d-block font-weight-bold";
        str = valhead[j].series + valhead[j].number + "/" +
                valhead[j].year + "<br>" +
            "FROM " + valhead[j].startValidityFormat + " TO "+
                                              valhead[j].endValidityFormat
        str = str.replace(/(?:\r\n|\r|\n)/g, '<br>');
        small2.innerHTML = str;
        li.appendChild(small2);
    }
}

function setnotamlocalvalues(valhead){
    if(typeVol_value != "L"){
        $('#id_div_aero').addClass('d-none');
    }

    select = document.getElementById('id_notam_fir');
    if(valhead != null){
        setNotamFIRSortedByCodeQ(select,valhead.listnotams.FIR);
    }else{
        var pAeroService = document.createElement('h4');
        pAeroService.className = "h6";
        pAeroService.innerHTML = "NIL";
        select.appendChild(pAeroService);
    }

}

function setnotamvalues(valhead){

    select = document.getElementById('id_notam_aerodep');
    if (valhead != null && valhead.listnotams.ADDep != null){
        document.getElementById('id_notam_aerodep_title').innerHTML = valhead.listnotams.ADDep.code + " " + valhead.listnotams.ADDep.name;
        setNotamAero(select,valhead.listnotams.ADDep, jsonParse.snowtams);
        $("#id_notam_aerodepdes").hide().prev().hide();
    }else{
        var pAeroService = document.createElement('h4');
        pAeroService.className = "h6";
        pAeroService.innerHTML = "NIL";
        select.appendChild(pAeroService);
    }

    select = document.getElementById('id_notam_aerodes');
    if (valhead != null && valhead.listnotams.ADDes != null){
        document.getElementById('id_notam_aerodes_title').innerHTML = valhead.listnotams.ADDes.code + " " + valhead.listnotams.ADDes.name;
        setNotamAero(select,valhead.listnotams.ADDes, jsonParse.snowtams);
    }else{
        var pAeroService = document.createElement('h4');
        pAeroService.className = "h6";
        pAeroService.innerHTML = "NIL";
        select.appendChild(pAeroService);
    }

    select = document.getElementById('id_notam_aerodepdes');
    if (valhead != null && valhead.listnotams.ADDepAdes != null){
        document.getElementById('id_notam_aerodepdes_title').innerHTML = valhead.listnotams.ADDepAdes.code + " " + valhead.listnotams.ADDepAdes.name;
        setNotamAero(select,valhead.listnotams.ADDepAdes, jsonParse.snowtams);
        $("#id_notam_aerodes").hide().prev().hide();
        $("#id_notam_aerodep").hide().prev().hide();
    }else{
        var pAeroService = document.createElement('h4');
        pAeroService.className = "h6";
        pAeroService.innerHTML = "NIL";
        select.appendChild(pAeroService);
    }

    select = document.getElementById('id_notam_aerodeg');
    if (valhead != null && valhead.listnotams.ADDeg != null && valhead.listnotams.ADDeg.length > 0){
        $("#id_notam_aerodeg").prev().show();
        setNotamDeg(select,valhead.listnotams.ADDeg, jsonParse.snowtams);
    }else{
        var pAeroService = document.createElement('h4');
        pAeroService.className = "h6";
        pAeroService.innerHTML = "NIL";
        select.appendChild(pAeroService);
    }

    select = document.getElementById('id_notam_fir');
    if (valhead != null){
        setNotamFIRSortedByCodeQ(select,valhead.listnotams.FIR);
    }else{
        var pAeroService = document.createElement('h4');
        pAeroService.className = "h6";
        pAeroService.innerHTML = "NIL";
        select.appendChild(pAeroService);
    }
}

/**
* Find the snowtam with location matching with the aerodrome code
**/
function findSnowtam(snowtams, aerodrome) {

    return snowtams.find(function(currentSnowtam) {
        return currentSnowtam.taMloc == aerodrome.code;
    })
}

function setNotamAerodrome(select, valheadaero, snowtams){
    valheadaero.map(function (ad) {
        var title = document.createElement("h4");
        title.className = "h5";
        title.innerHTML = ad.code + " " + ad.name;
        select.appendChild(title);
        setNotamAero(select, ad, snowtams);
    });
}

function setNotamAerodromeLocal(select, valheadaero, snowtams){
    var title = document.createElement("h4");
    title.className = "h5";
    title.innerHTML = txt_aerodepdest + " :";
    select.appendChild(title);
    valheadaero.map(function (ad) {
        var title = document.createElement("h4");
        title.className = "h5";
        title.innerHTML = ad.code + " " + ad.name;
        select.appendChild(title);

       setNotamAero(select, ad, snowtams)
    });
}

//menu for aero DEP, DEST, DEG : 12 fields
function setNotamAero(select, valheadaero, snowtam){
    setNotamValues(select, prepa_aeroservices, valheadaero.aerodromes_services,  findSnowtam(snowtam, valheadaero));
    setNotamValues(select, prepa_movement,valheadaero.aire_mouvement);
    setNotamValues(select, prepa_traffic,valheadaero.aire_trafic);
    setNotamValues(select, prepa_balise,valheadaero.balisage);
    setNotamValues(select, prepa_landingInstall,valheadaero.aides_atter_instal_radionav_GNSS);
    setNotamValues(select, prepa_procedures,valheadaero.procedures);
    setNotamValues(select, prepa_orga,valheadaero.organisation_espace_services_circulation);
    setNotamValues(select, prepa_meteoEquip,valheadaero.meteorologie_equipements);
    setNotamValues(select, prepa_reglementation,valheadaero.reglementation_espace_aerien);
    setNotamValues(select, prepa_avertissement,valheadaero.avertissements_navigation);
    setNotamValues(select, prepa_obstacles,valheadaero.obstacles);
    setNotamValues(select, prepa_otherInfo,valheadaero.autres_info);
    if (typeVol_value === "L"){
        $("#id_notam_aerodep").prev().hide();
        $("#id_notam_aerodes").prev().hide();
        $("#id_notam_aerodeg").prev().hide();
    }

}

function setNotamAeroAlt(select, valheadaero, snowtams){
    valheadaero.map(function (ad) {
        var title = document.createElement("h4");
        title.className = "h5";
        title.innerHTML = ad.code + " " + ad.name;
        select.appendChild(title);

        setNotamValues(select, prepa_aeroservices, ad.aerodromes_services, findSnowtam(snowtams, ad));
        setNotamValues(select, prepa_movement,ad.aire_mouvement);
        setNotamValues(select, prepa_traffic,ad.aire_trafic);
        setNotamValues(select, prepa_balise,ad.balisage);
        setNotamValues(select, prepa_landingInstall,ad.aides_atter_instal_radionav_GNSS);
        setNotamValues(select, prepa_procedures,ad.procedures);
        setNotamValues(select, prepa_orga,ad.organisation_espace_services_circulation);
        setNotamValues(select, prepa_meteoEquip,ad.meteorologie_equipements);
        setNotamValues(select, prepa_reglementation,ad.reglementation_espace_aerien);
        setNotamValues(select, prepa_avertissement,ad.avertissements_navigation);
        setNotamValues(select, prepa_obstacles,ad.obstacles);
        setNotamValues(select, prepa_otherInfo,ad.autres_info);
    });
}

function setTitleTag(select,titleVal){
    var pAeroService = document.createElement('h5');
    pAeroService.className = "h6";
    pAeroService.innerHTML = titleVal;
    select.appendChild(pAeroService);
}

function setNilTag(select,displayvalue){
    if (displayvalue == false){
        var ul = document.createElement('ul');
        ul.className = "list-unstyled results-filters";
        var li = document.createElement('li');
        var p = document.createElement('small');
        p.className = "d-block";
        p.innerHTML = "NIL";
        li.appendChild(p);
        ul.appendChild(li);
        select.appendChild(ul);
    }
}

//menu for aero SUR : 9 fields
function setNotamAeroSur(select, valheadaero, snowtams){
    valheadaero.map(function (ad) {
        var title = document.createElement("h4");
        title.className = "h5";
        title.innerHTML = ad.code + " " + ad.name;
        select.appendChild(title);

        setNotamValues(select, prepa_aeroservices, ad.aerodromes_services, findSnowtam(snowtams, ad));
        setNotamValues(select, prepa_movement, ad.aire_mouvement);
        setNotamValues(select, prepa_traffic, ad.aire_trafic);
        setNotamValues(select, prepa_balise, ad.balisage);
        setNotamValues(select, prepa_landingInstall, ad.aides_atter_instal_radionav_GNSS);
        setNotamValues(select, prepa_procedures, ad.procedures);
        setNotamValues(select, prepa_orga, ad.organisation_espace_services_circulation);
        setNotamValues(select, prepa_meteoEquip, ad.meteorologie_equipements);
        setNotamValues(select, prepa_otherInfo, ad.autres_info);
    });
}

function setNotamDeg(select, valheadaero, snowtams){
    valheadaero.map(function (deg) {
        var title = document.createElement("h4");
        title.className = "h5";
        title.innerHTML = deg.code + " " + deg.name;
        select.appendChild(title);

        setNotamValues(select, prepa_aeroservices, deg.aerodromes_services, findSnowtam(snowtams, deg));
        setNotamValues(select, prepa_movement,deg.aire_mouvement);
        setNotamValues(select, prepa_traffic,deg.aire_trafic);
        setNotamValues(select, prepa_balise,deg.balisage);
        setNotamValues(select, prepa_landingInstall,deg.aides_atter_instal_radionav_GNSS);
        setNotamValues(select, prepa_procedures,deg.procedures);
        setNotamValues(select, prepa_orga,deg.organisation_espace_services_circulation);
        setNotamValues(select, prepa_meteoEquip,deg.meteorologie_equipements);
        setNotamValues(select, prepa_reglementation,deg.reglementation_espace_aerien);
        setNotamValues(select, prepa_avertissement,deg.avertissements_navigation);
        setNotamValues(select, prepa_obstacles,deg.obstacles);
        setNotamValues(select, prepa_otherInfo,deg.autres_info);
    });
}

function setNotamValues(select, menu, valheadElem, snowtam) {

    var pAeroService = document.createElement('h5');
    pAeroService.className = "h6";
    pAeroService.innerHTML = menu;
    select.appendChild(pAeroService);

    var firList = new Array;
    firList[0] = "list-unstyled results-filters";
    firList[1] = "list-unstyled results-filters tempfond";

    var select_all_cb = document.getElementById("id_notam_select_all_checkbox");
    select_all_cb.checked = true;

    select_all_cb.addEventListener("change", function() {
        var all_cb = document.querySelectorAll("input.d-block[type=checkbox]");
        all_cb.forEach(function (cb) {
            cb.checked = select_all_cb.checked;
        })
    });

    if(typeof snowtam != 'undefined' && menu == prepa_aeroservices) {

        var newSnowtam = new Snowtam(snowtam);
        var ul = document.createElement('ul');
        ul.className = "list-unstyled results-filters";
        ul.innerHTML = newSnowtam.getSnowtamSection();
        select.appendChild(ul);

        $("#"+ newSnowtam.getCheckboxId()).on("change", function(e) {
            select_all_cb.checked = isAllCheckboxAreChecked();

        })
    }

    if (valheadElem && valheadElem.length > 0)
    {
        for (var i = 0; i < valheadElem.length ;i++) {

            var div_checkbox = document.createElement("div");
            div_checkbox.className = "form-check";

            var checkbox = document.createElement("input");
            checkbox.id = "id_notam_checkbox_" + valheadElem[i].id + "_" + menu + "_" + i;
            checkbox.type = "checkbox";
            checkbox.className = "d-block form-control";
            checkbox.checked = select_all_cb.checked;

            checkbox.addEventListener("change", function() {
                select_all_cb.checked = isAllCheckboxAreChecked();
            });

            var label = document.createElement("label");
            label.className = "form-text";
            label.setAttribute("for", checkbox.id);

            var id_div = document.createElement("div");
            id_div.style.display = "none";
            id_div.innerHTML = valheadElem[i].id;

            var ul = document.createElement('ul');
            ul.className = firList[i%2];

            div_checkbox.appendChild(checkbox);
            div_checkbox.appendChild(label);
            div_checkbox.appendChild(id_div);
            ul.appendChild(div_checkbox);

            var li = document.createElement('li');
            var p = document.createElement('small');
            p.className = "d-block h6 tempstyle";
            if (valheadElem[i].number < 10) {
                valheadElem[i].number = "000" + valheadElem[i].number
            } else if (valheadElem[i].number < 100) {
                valheadElem[i].number = "00" + valheadElem[i].number
            } else if (valheadElem[i].number < 1000) {
                valheadElem[i].number = "0" + valheadElem[i].number
            }
            if (valheadElem[i].nof == null) valheadElem[i].nof = "";
            if (valheadElem[i].series == null) valheadElem[i].series= "";
            if (valheadElem[i].number == null) valheadElem[i].number = "";
            if (valheadElem[i].year == null) valheadElem[i].year = "";
            p.innerHTML = valheadElem[i].nof
                + "-" + valheadElem[i].series
                + valheadElem[i].number
                + "/" + valheadElem[i].year;
            li.appendChild(p);
            ul.appendChild(li);

            var li2 = document.createElement('li');
            var p2 = document.createElement('small');
            p2.className = "d-block notam-text";

            p2.innerHTML = prepa_from + valheadElem[i].startValidityFormat
                + prepa_to
                + valheadElem[i].endValidityFormat
                + " "
            if(typeof valheadElem[i].estimation != "undefined") {
                p2.innerHTML = p2.innerHTML + prepa_ests
            }

            li2.appendChild(p2);
            ul.appendChild(li2);

            var li9 = document.createElement('li');
            var p9 = document.createElement('small');
            p9.className = "d-block notam-text";
            p9.innerHTML = prepa_ASItemA + " " + valheadElem[i].itemA;
            li9.appendChild(p9);
            ul.appendChild(li9);

            var li3 = document.createElement('li');
            var p3 = document.createElement('small');
            p3.className = "d-block notam-text";
            p3.innerHTML = prepa_ASQLine + " " + valheadElem[i].qLine.fir + " / "
                + "Q" + valheadElem[i].qLine.code23
                + valheadElem[i].qLine.code45 + " / "
                + valheadElem[i].qLine.traffic + " / "
                + valheadElem[i].qLine.purpose + " / "
                + valheadElem[i].qLine.scope + " / "
                + (parseInt(valheadElem[i].qLine.lower,10)<10?'00':parseInt(valheadElem[i].qLine.lower,10)<100?'0':'')
                + valheadElem[i].qLine.lower + "/" //no spaces between lower/upper
                + (parseInt(valheadElem[i].qLine.upper,10)<10?'00':parseInt(valheadElem[i].qLine.upper,10)<100?'0':'')
                + valheadElem[i].qLine.upper + " / "
                + valheadElem[i].coordinates
                + (parseInt(valheadElem[i].radius,10)<10?'00':parseInt(valheadElem[i].radius,10)<100?'0':'')
                +  valheadElem[i].radius;
            li3.appendChild(p3);
            ul.appendChild(li3);

            if (valheadElem[i].itemD != null) {
                var li4 = document.createElement('li');
                var pItemD = document.createElement('small');
                pItemD.className = "d-block notam-text";
                str = prepa_ASItemD + " " + valheadElem[i].itemD;
                str = str.replace(/(?:\r\n|\r|\n)/g, '<br>');
                pItemD.innerHTML = str;
                li4.appendChild(pItemD);
                ul.appendChild(li4);
            }

            var li5 = document.createElement('li');
            var pItemE = document.createElement('small');
            pItemE.className = "d-block notam-text";
            // test multilanguage
            if (valheadElem[i].multiLanguage.itemE.length>0){
                str = prepa_ASItemE + " " + valheadElem[i].multiLanguage.itemE;
            }else{
                str = prepa_ASItemE + " " + valheadElem[i].itemE;
            }
            str = str.replace(/(?:\r\n|\r|\n)/g, '<br>');
            pItemE.innerHTML = str;
            li5.appendChild(pItemE);
            ul.appendChild(li5);

            if (valheadElem[i].itemF != null) {
                var li6 = document.createElement('li');
                var pItemF = document.createElement('small');
                pItemF.className = "d-block notam-text";
                str = prepa_ASItemF + " " + valheadElem[i].itemF;
                str = str.replace(/(?:\r\n|\r|\n)/g, '<br>');
                pItemF.innerHTML = str;
                li6.appendChild(pItemF);
                ul.appendChild(li6);
            }

            if (valheadElem[i].itemG != null) {
                var li7 = document.createElement('li');
                var pItemG = document.createElement('small');
                pItemG.className = "d-block notam-text";
                str = prepa_ASItemG + " " + valheadElem[i].itemG;
                str = str.replace(/(?:\r\n|\r|\n)/g, '<br>');
                pItemG.innerHTML = str;
                li7.appendChild(pItemG);
                ul.appendChild(li7);
            }
            select.appendChild(ul);
        }
    } else {
        var ul = document.createElement('ul');
        ul.className = "list-unstyled results-filters";
        var li = document.createElement('li');
        var p = document.createElement('small');
        p.className = "d-block";
        p.innerHTML = "NIL";
        li.appendChild(p);
        ul.appendChild(li);
        select.appendChild(ul);
    }

}

/**
* Check if all checkbox are checked
**/
function isAllCheckboxAreChecked() {
     var all_cb = document.querySelectorAll("input.d-block[type=checkbox]");
     var all_selected = true;
     all_cb.forEach(function (cb) {
        if (!cb.checked) {
            all_selected = false;
        }
     });

 return all_selected;
}


/**
* Vérification des champs de la première page de préparation de vol
**/
function verifDataNotamRouteprep() {
    var returnval = false;
    departureDate_value = document.getElementById("id_departureDate_val").value;
    departureTime_value = document.getElementById("id_departureTime_val").value;

    if(typeVol_value === 'N') {
        aerodep_value = document.getElementById('id_aerodep_val').value;
        aerodest_value = document.getElementById('id_aerodest_val').value;
    } else if(typeVol_value === 'L') {
        aerodep_value = document.getElementById('id_aerodeplocal_val').value;
        aerodest_value = document.getElementById('id_aerodeplocal_val').value;
    }

    waypoints_array = new Array;
    var flightTypeFormat = checkFlightTypeFormat();

    if (flightTypeFormat) {
        var waypointsFormat = checkWaypointsFormat();
        var aerodestFormat = checkAerodestFormat();
        var aerodepFormat = checkAerodepFormat();
        var dateTime = checkDate();
        if (aerodestFormat && aerodepFormat) {
            var isAeordepWithAerodestValid = isAerodepWithAerodestValid(document.getElementById('id_aerodep_val'));
        }
        if(typeVol_value === 'N') {
            var aerodegFormat = checkAeroListNavIsValid("prepa_notam_aeroNotValid");
            var emptyAltAero = checkEmptyAltAeroList();
            var aeroIntegrite = checkAeroNavIntegrite();
            
            if(!aeroIntegrite.state){
            	WB.navigator.scrollToError(aeroIntegrite.aeroInError[0])
            	return false;
            }
            
            if(emptyAltAero.state){
            	WB.navigator.scrollToError(document.getElementById(emptyAltAero.aeroInError[0]))
            	emptyAltAero.aeroInError.map(function(fieldId){
            		document.getElementById(fieldId).style.display = "block" 
            		addErrorField("#id"+ fieldId.split("id")[2])
            	})
            	
            	return false;
            }

            if (aerodepFormat && aerodestFormat && waypointsFormat && aerodegFormat && dateTime && isAeordepWithAerodestValid) {
                return true;
            }
            return false;
        } else if (typeVol_value === 'L')  {
			var aerodegFormat = checkAeroListNavIsValid("prepa_notam_aeroNotValid");
            var emptyAltAero = checkEmptyAltAeroList();
            var aeroIntegrite = checkAeroNavIntegrite();
            
            if(!aeroIntegrite.state){
            	WB.navigator.scrollToError(aeroIntegrite.aeroInError[0])
            	return false;
            }
            
            if(emptyAltAero.state){
            	WB.navigator.scrollToError(document.getElementById(emptyAltAero.aeroInError[0]))
            	emptyAltAero.aeroInError.map(function(fieldId){
            		document.getElementById(fieldId).style.display = "block" 
            		addErrorField("#id"+ fieldId.split("id")[2])
            	})
            	
            	return false;
            }

            if (aerodepFormat && waypointsFormat && aerodegFormat && dateTime) {
                return true;
            }
            return false;
		}
    }
    return returnval;
}

function verifDataNotamFir() {
    var returnval = false;
    var vfrIfrChecked = checkVfrIfrError();
    var isFirListValid = checkFirList();
    var plafondCoherence = checkPlafondCoherenceError();
    var plancher = checkPlancherError();
    var plafond = checkPlafondError();
    var duration = checkDurationTimeFormat('id_durationTime_notam_fir_search_val', 'prepa_durationTimeError');
    var dateTime = checkDate();

    if(isFirListValid) {
        var isFirListeNameValid = checkFirListIsValid();

        if(duration && plancher && plafond && plafondCoherence && isFirListeNameValid && dateTime && vfrIfrChecked) {
            departureDate_value = document.getElementById("id_departureDate_notam_fir_val").value;
            departureTime_value = document.getElementById("id_departureTime_notam_fir_val").value;
            notam_durationTime_value = document.getElementById("id_durationTime_notam_fir_search_val").value;
            notam_flight_level_lower_value = document.getElementById("id_flight_level_lower_val").value;
            notam_flight_level_upper_value = document.getElementById("id_flight_level_upper_val").value;

            var ifr = document.getElementById("id_notam_ifr");
            var vfr = document.getElementById("id_notam_vfr");
            if(ifr.checked) {
                if(vfr.checked) {
                    notam_flight_rules_value = vfr.value + ifr.value;
                } else {
                    notam_flight_rules_value = ifr.value;
                }
            } else {
                if(vfr.checked) {
                    notam_flight_rules_value = vfr.value;
                } 
            }

            returnval = true;
        }
    }
    return returnval;
}

function verifDataNotamCyl() {
    var returnval = false;
    
    var rayon = checkRayonError();
    var longitude = checkLongitudeError('id_cylinder_center_longitude_val', 'prepa_notam_longitude_error');
    var latitude = checkLatitudeError('id_cylinder_center_latitude_val', 'prepa_notam_latitude_error');
    var vfrIfrChecked = checkVfrIfrError();
    var plafond = checkPlafondError();
    var plancher = checkPlancherError();
    var plafondCoherence = checkPlafondCoherenceError();
    var duration = checkDurationTimeFormat('id_durationTime_notam_fir_search_val', 'prepa_durationTimeError');
    var dateTime = checkDate();
    
    if(duration && plancher && plafond && plafondCoherence && latitude && longitude && rayon && dateTime && vfrIfrChecked) {
        departureDate_value = document.getElementById("id_departureDate_notam_fir_val").value;
        departureTime_value = document.getElementById("id_departureTime_notam_fir_val").value;
        notam_durationTime_value = document.getElementById("id_durationTime_notam_fir_search_val").value;
        notam_flight_level_lower_value = document.getElementById("id_flight_level_lower_val").value;
        notam_flight_level_upper_value = document.getElementById("id_flight_level_upper_val").value;
        notam_cylinder_radius_value = document.getElementById("id_cylinder_radius_val").value;
        notam_cylinder_center_latitude_value = document.getElementById("id_cylinder_center_latitude_val").value.toUpperCase();
        notam_cylinder_center_longitude_value = document.getElementById("id_cylinder_center_longitude_val").value.toUpperCase();

        var ifr = document.getElementById("id_notam_ifr");
        var vfr = document.getElementById("id_notam_vfr");
        if(ifr.checked) {
            if(vfr.checked) {
                notam_flight_rules_value = vfr.value + ifr.value;
            } else {
                notam_flight_rules_value = ifr.value;
            }
        } else {
            if(vfr.checked) {
                notam_flight_rules_value = vfr.value;
            } else {
                notam_flight_rules_value = "";
            }
        }

        returnval = true;
    }

    return returnval;
}

function verifDataNotamRoute() {
    var returnval = false;    
    var vfrIfrChecked = checkVfrIfrError();
    var couloir = checkCouloirError();
    var rayon = checkRayonError('id_cylinder_radius_val', 'prepa_rayonError');
    var plafond = checkPlafondError();
    var plafondCoherence = checkPlafondCoherenceError();
    var plancher = checkPlancherError();
    var duration = checkDurationTimeFormat("notam_durationTime_route_value", "prepa_durationTimeError");
    
    if(duration && plancher && plafond && plafondCoherence && rayon && couloir && vfrIfrChecked) {
        departureDate_value = document.getElementById("id_date_prepaform").innerHTML;
        departureTime_value = document.getElementById("id_hour_prepaform").innerHTML;
        aerodep_value = document.getElementById("id_dep_prepaform").innerHTML.toUpperCase();
        aerodest_value = document.getElementById("id_dest_prepaform").innerHTML.toUpperCase();
        typeVol_value = document.getElementById("id_type_prepaform").innerHTML;

        var ifr = document.getElementById("id_notam_ifr");
        var vfr = document.getElementById("id_notam_vfr");
        if(ifr.checked === true) {
            if(vfr.checked) {
                notam_flight_rules_value = vfr.value + ifr.value;
            } else {
                notam_flight_rules_value = ifr.value;
            }
        } else {
            if(vfr.checked === true) {
                notam_flight_rules_value = vfr.value;
            } else {
                notam_flight_rules_value = "";
            }
        }

        returnval = true;
    }
    return returnval;
}

function makeAircraft(){

    if( $('#id_immat_aeronef').length ) {
        if (userpref_value != ""){
            if (userpref_value.aircraft.length == 1){
                document.getElementById('id_immat_aeronef').innerHTML =  userpref_value.aircraft[0].aircraft_id;
                document.getElementById('id_model_aeronef').innerHTML =  userpref_value.aircraft[0].aircraft_type;
                aircraft_id_value = userpref_value.aircraft[0].aircraft_id;
                aircraft_type_value = userpref_value.aircraft[0].aircraft_type;
            }else if (aircraft_select_value != -1){
                document.getElementById('id_immat_aeronef').innerHTML =  userpref_value.aircraft[aircraft_select_value].aircraft_id;
                document.getElementById('id_model_aeronef').innerHTML =  userpref_value.aircraft[aircraft_select_value].aircraft_type;
                aircraft_id_value = userpref_value.aircraft[aircraft_select_value].aircraft_id;
                aircraft_type_value = userpref_value.aircraft[aircraft_select_value].aircraft_type;
            }
        }
    }

}


function makeAircraftList(){

    for (var i = 0; i<userpref_value.aircraft.length; i++){
         var modalaircraftList = document.getElementById('id_aerouser');
         var linka = document.createElement('a');
         var carditem = document.createElement('div');
         var cardcontent = document.createElement('DIV');
         var img = document.createElement('img');
         var span = document.createElement('span');
         var p = document.createElement('p');
         var modele = document.createElement('small');

        linka.className = "aside-link d-block ajax-link";
        linka.href= NODE_SOFIA + "/sofia/pages/prepavol.html";
        linka.id = 'id_a_item_' + userpref_value.aircraft[i].aircraft_id;
        linka.name = i;

        carditem.className = "aircraft-card";
        carditem.id = 'id_item_' + userpref_value.aircraft[i].aircraft_id;


        cardcontent.className = "aircraft-card-text";

        img.src = NODE_SOFIA + "/content/sofia/img/plane-outline.svg";

        p.className = "mb-0 text-dark";
        p.innerHTML = userpref_value.aircraft[i].aircraft_id;

        modele.className="d-block";
        modele.innerHTML = userpref_value.aircraft[i].aircraft_type;

        span.className = "icon-arrow-right";

        p.appendChild(modele);

        cardcontent.appendChild(img);
        cardcontent.appendChild(p);

        carditem.appendChild(cardcontent);
        carditem.appendChild(span);

        linka.appendChild(carditem);
        modalaircraftList.appendChild(linka);
        document.getElementById('id_a_item_' + userpref_value.aircraft[i].aircraft_id).setAttribute("data-target","aside-target");

        linka.onclick = function(){
            aircraft_select_value = this.name;
        };
    }
}

function saveModal(){
    if ((textUser != "anonymous") && (textUser != "") ) {
        if (title_value == ""){
            $('#id_modalSave').modal('show');
        }else{
            validSave(title_value);
        }
    }else{
        cleanError();
        select = document.getElementById('id_modalError');
        var opt = document.createElement('span');
        opt.value = 0;
        opt.innerHTML = "vous devez etre connecté";
        opt.id = "id_modalError_msg";
        select.appendChild(opt);
        $('#modalError').modal('show');
    }
}

function validSave(valueSaveName){
    if (valueSaveName != ""){
        title_value = valueSaveName;
        $.ajax({
            type: 'POST',
            url: NODE_SOFIA + '/sofia',
            data: {':operation' : 'postsavepref',
                   "saveName" : valueSaveName,
                   "typeVol" : typeVol_value,
                   "aircraft_id" : aircraft_id_value,
                   "aircraft_type" : aircraft_type_value,
                   "flight_adep" : aerodep_value.toUpperCase(),
                   "flight_ades" : aerodest_value.toUpperCase(),
                   "flight_rules" : flight_rules_value,
                   "flight_date" : sofiaDateTime.getUTCDateTimeSTD(),
                   "flight_eobt" : sofiaDateTime.getUTCDateTimeSTD(),
                   "flight_eet" : totalEet_hour_value + totalEet_minute_value,
                   "isFromSofia" : "true"
                   },
            dataType: 'json',
            success: function(data){
                $('#id_modalSaveResult').modal('show');
            },
            error: function(){
                jsonParse = null;

            },
            async:true
        });
    }
}

function saveInSession(){
        $.ajax({
            type: 'POST',
            url: NODE_SOFIA + '/sofia',
            data: {':operation' : 'postsaveinsession',
                    "typeVol" : typeVol_value,
                   "aircraft_id" : aircraft_id_value,
                   "aircraft_type" : aircraft_type_value,
                   "flight_adep" : aerodep_value.toUpperCase(),
                   "flight_ades" : aerodest_value.toUpperCase(),
                   "flight_rules" : flight_rules_value,
                   "flight_date" : sofiaDateTime.getUTCDateTimeSTD(),
                   "flight_eobt" : sofiaDateTime.getUTCDateTimeSTD(),
                   "flight_eet" : totalEet_hour_value + totalEet_minute_value
                   },
            dataType: 'json',
            success: function(data){

            },
            error: function(){
                jsonParse = null;

            },
            async:true
        });
}

function closeHelp(container) {
    container.className = 'collapse collapse-parent';
    container.previousElementSibling.className = 'btn-reset badge badge-light collapsed';
    var elemt;
    if ($(container).attr('id') == "help-collapse-1"){
        elemt = $(container.parentNode).find('label[id="labelVolLocal"]').focus();
    }else if ($(container).attr('id') == "help-collapse-2"){
        elemt = $(container.parentNode).find('p').focus();
    }else {
        if ($(container.parentNode).find('input[type="text"]').length == 1){
            elemt = $(container.parentNode).find('input[type="text"]').focus();
        } else {
            var previousElement = container.previousElementSibling;
            previousElement = previousElement.previousElementSibling;
            elemt =  $(previousElement).find('label').focus();
       }
    }
    var o = elemt.offset().top, $w = $(window);
        $w.scrollTop(o - ($w.height() / 2));
}

function desactivate_printPDF_button(href){
    if (href.indexOf("notamroute.html") <= -1){
        $("#id_notamroute_print_button").prop('disabled', true);
    }
    if (href.indexOf("notamaero.html") <= -1){
        $("#id_notamaero_print_button").prop('disabled', true);
    }
    if (href.indexOf("notamfir.html") <= -1){
        $("#id_notamfir_print_button").prop('disabled', true);
    }
    if (href.indexOf("notamarea.html") <= -1){
        $("#id_notamarea_print_button").prop('disabled', true);
    }
    if (href.indexOf("meteoroute.html") <= -1){
        $("#id_meteoroute_print_button").prop('disabled', true);
    }
}

function handleRefresh(location) {
    var spinnerShow = function(target) {
        if (Modernizr.smil) {
          $(target).prepend( '<div class="spinner-loader" />' );
        } else {
          $(target).prepend( '<div class="spinner-loader"><div class="c1"></div><div class="c2"></div><div class="c3"></div></div>' );
        }
    }

    //Notam results
    if (location.pathname.indexOf("notamfir") != -1 ||
        location.pathname.indexOf("notamroute") != -1 ||
        location.pathname.indexOf("notamarea") != -1 ||
        location.pathname.indexOf("notamaero") != -1) {
        if (sessionNotamValues != null) {
            var jsonParse = JSON.parse(sessionNotamValues);
            spinnerShow(jsonParse.target);
            if (jsonParse.route != null) {
                var route = jsonParse.route.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
                jsonParse.route = route;

                if (jsonParse.route[0] != null && jsonParse.route[jsonParse.route.length - 1] != null) {
                    aerodep_value = jsonParse.route[0];
                    aerodep_trajet_value = jsonParse.route[0];
                    aerodest_trajet_value = jsonParse.route[jsonParse.route.length - 1];
                    aerodest_value = jsonParse.route[jsonParse.route.length - 1];
                }

                if (jsonParse.route.length > 2) {
                    waypoints_array = new Array;
                    waypoints_trajet_array = new Array;
                    for (var i = 1; i < jsonParse.route.length - 1; i++) {
                        waypoints_array.push(jsonParse.route[i]);
                        waypoints_trajet_array.push(jsonParse.route[i]);
                    }
                }
            }

            if (jsonParse.alt!= null) {
                var alt = jsonParse.alt.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
                jsonParse.alt = alt;

                if (jsonParse.operation.indexOf("NarrowRoute") > -1) {
                    degaList = new Array;
                    for (var i = 0; i < jsonParse.alt.length; i++) {
                        degaList.push(jsonParse.alt[i]);
                    }
                } else {
                    if (jsonParse.alt[0] != null) {
                        alt1_value = jsonParse.alt[0];
                        alt1_trajet_value = jsonParse.alt[0];
                    }
                    if (jsonParse.alt[1] != null) {
                        alt2_value = jsonParse.alt[1];
                        alt2_trajet_value = jsonParse.alt[1];
                    }
                }
            }

            if (jsonParse.fir != null) {
                var fir = jsonParse.fir.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
                jsonParse.fir = fir;
                firList = jsonParse.fir;
            }

            if (jsonParse.aero != null) {
                var aero = jsonParse.aero.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
                jsonParse.aero = aero;
                aeroList = jsonParse.aero;
            }

            if (jsonParse.lat != null && jsonParse.long != null) {
                aerodep_value = jsonParse.lat;
                aerodest_value = jsonParse.lat;
                aerodep_trajet_value = jsonParse.lat
            }

            if (jsonParse.routeVal == true || jsonParse.routeVal == "true") {
                route_val = true;
            } else {
                route_val = false;
            }

            if (jsonParse.radius != null) {
                notam_cylinder_radius_value = jsonParse.radius;
            } else if (jsonParse.radiusAD != null) {
                notam_cylinder_radius_value = jsonParse.radiusAD;
            }

            if (textFormatDate != jsonParse.lang) {
                if (textFormatDate == "fr") {
                    jsonParse.departure_date = jsonParse.departure_date.substring(8) + "-" + jsonParse.departure_date.substring(5, 7) + "-" + jsonParse.departure_date.substring(0, 4);
                    departure_date = jsonParse.departure_date;
                    departureDate_value = jsonParse.departure_date
                    SofiaDateTime.date.setUTCDate(departureDate_value.substring(0, 2));
                    SofiaDateTime.date.setUTCMonth(departureDate_value.substring(3, 5) - 1);
                    SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(6));
                } else {
                    jsonParse.departure_date = jsonParse.departure_date.substring(6) + "-" + jsonParse.departure_date.substring(3, 5) + "-" + jsonParse.departure_date.substring(0, 2);
                    departure_date = jsonParse.departure_date;
                    departureDate_value = jsonParse.departure_date;
                    SofiaDateTime.date.setUTCDate(departureDate_value.substring(8));
                    SofiaDateTime.date.setUTCMonth(departureDate_value.substring(5, 7) - 1);
                    SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(0, 4));
                }
            } else {
                if (jsonParse.lang == "fr") {
                    departure_date = jsonParse.departure_date;
                    departureDate_value = jsonParse.departure_date;
                    SofiaDateTime.date.setUTCDate(departureDate_value.substring(0, 2));
                    SofiaDateTime.date.setUTCMonth(departureDate_value.substring(3, 5) - 1);
                    SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(6));
                } else {
                    departure_date = jsonParse.departure_date;
                    departureDate_value = jsonParse.departure_date;
                    SofiaDateTime.date.setUTCDate(departureDate_value.substring(8));
                    SofiaDateTime.date.setUTCMonth(departureDate_value.substring(5, 7) - 1);
                    SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(0, 4));
                }
            }

            departure_time = jsonParse.departure_time;
            departureTime_value = jsonParse.departure_time;
            SofiaDateTime.date.setUTCHours(departureTime_value.substring(0, 2));
            SofiaDateTime.date.setUTCMinutes(departureTime_value.substring(2, 4));

            typeVol_value = jsonParse.typeVol;
            notam_durationTime_value = jsonParse.duration;
            notam_durationTime_route_value = jsonParse.duration;
            notam_flight_level_lower_value = jsonParse.fl_lower;
            notam_flight_level_upper_value = jsonParse.fl_upper;
            notam_couloir_value = jsonParse.width;
            notam_flight_rules_value = jsonParse.traffic;
            notam_cylinder_center_latitude_value = jsonParse.lat;
            notam_cylinder_center_longitude_value = jsonParse.long;

            sendData(jsonParse, jsonParse.target, jsonParse.href)
        }
    } else if (location.pathname.indexOf("meteoopmet") != -1) {
        if (sessionOpmetValues != null) {
            var jsonParse = JSON.parse(sessionOpmetValues);
            spinnerShow(jsonParse.target);
            if (jsonParse.aerodromes != null) {
                var aerodromes = jsonParse.aerodromes.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');

                for (var i = 0; i < aerodromes.length; i++) {
                    aeroList.push(aerodromes[i]);
                }
            }
            jsonParse.aerodromes = aerodromes;

            sendData(jsonParse, jsonParse.target, jsonParse.href)
        }
    } else if (location.pathname.indexOf("meteoroute") != -1) {
        if (sessionRouteValues != null) {
            var jsonParse = JSON.parse(sessionRouteValues);
            spinnerShow(jsonParse.target);

            if (jsonParse.route != null) {
                var route = jsonParse.route.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
                jsonParse.route = route;

                if (jsonParse.route[0] != null && jsonParse.route[jsonParse.route.length - 1] != null) {
                    aerodep_value = jsonParse.route[0];
                    aerodep_trajet_value = jsonParse.route[0];
                    aerodest_trajet_value = jsonParse.route[jsonParse.route.length - 1];
                    aerodest_value = jsonParse.route[jsonParse.route.length - 1];
                }

                waypoints_array = new Array;
                waypoints_trajet_array = new Array;
                if (jsonParse.route.length > 2) {
                    for (var i = 1; i < jsonParse.route.length - 1; i++) {
                        waypoints_arrdeay.push(jsonParse.route[i]);
                        waypoints_trajet_array.push(jsonParse.route[i]);
                    }
                }
            } else {
                aerodep_value = jsonParse.adep;
                aerodep_trajet_value = jsonParse.adep
                aerodest_trajet_value = jsonParse.ades;
                aerodest_value = jsonParse.ades;
            }
            if (jsonParse.alt!= "null") {
                var alt = jsonParse.alt.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
                jsonParse.alt = alt;
                if (jsonParse.alt[0] != null) {
                    alt1_value = jsonParse.alt[0];
                    alt1_trajet_value = jsonParse.alt[0];
                }
                if (jsonParse.alt[1] != null) {
                    alt2_value = jsonParse.alt[1];
                    alt2_trajet_value = jsonParse.alt[1];
                }

                degaList = new Array;
                for (var i = 0; i < jsonParse.alt.length; i++) {
                    degaList.push(jsonParse.alt[i]);
                }
            } else {
                delete jsonParse.alt;
                if (jsonParse.alt1 != null && jsonParse.alt1 != "") {
                    alt1_value = jsonParse.alt1
                    alt1_trajet_value = jsonParse.alt1;
                }
                if (jsonParse.alt2 != null && jsonParse.alt2 != "") {
                    alt2_value = jsonParse.alt2
                    alt2_trajet_value = jsonParse.alt2;
                }
            }
            if (jsonParse.lat != null && jsonParse.long != null) {
                aerodep_value = jsonParse.lat;
                aerodest_value = jsonParse.lat;
                aerodep_trajet_value = jsonParse.lat
            }
            if (jsonParse.routeVal == true || jsonParse.routeVal == "true") {
                route_val = true;
            } else {
                route_val = false;
            }

            if (textFormatDate != jsonParse.lang) {
                if (textFormatDate == "fr") {
                    jsonParse.departure_date = jsonParse.departure_date.substring(8) + "-" + jsonParse.departure_date.substring(5, 7) + "-" + jsonParse.departure_date.substring(0, 4);
                    departure_date = jsonParse.departure_date;
                    departureDate_value = jsonParse.departure_date
                    SofiaDateTime.date.setUTCDate(departureDate_value.substring(0, 2));
                    SofiaDateTime.date.setUTCMonth(departureDate_value.substring(3, 5) - 1);
                    SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(6));
                } else {
                    jsonParse.departure_date = jsonParse.departure_date.substring(6) + "-" + jsonParse.departure_date.substring(3, 5) + "-" + jsonParse.departure_date.substring(0, 2);
                    departure_date = jsonParse.departure_date;
                    departureDate_value = jsonParse.departure_date;
                    SofiaDateTime.date.setUTCDate(departureDate_value.substring(8));
                    SofiaDateTime.date.setUTCMonth(departureDate_value.substring(5, 7) - 1);
                    SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(0, 4));
                }
            } else {
                if (jsonParse.lang == "fr") {
                    departure_date = jsonParse.departure_date;
                    departureDate_value = jsonParse.departure_date;
                    SofiaDateTime.date.setUTCDate(departureDate_value.substring(0, 2));
                    SofiaDateTime.date.setUTCMonth(departureDate_value.substring(3, 5) - 1);
                    SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(6));
                } else {
                    departure_date = jsonParse.departure_date;
                    departureDate_value = jsonParse.departure_date;
                    SofiaDateTime.date.setUTCDate(departureDate_value.substring(8));
                    SofiaDateTime.date.setUTCMonth(departureDate_value.substring(5, 7) - 1);
                    SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(0, 4));
                }
            }

            departure_time = jsonParse.departure_time;
            departureTime_value = jsonParse.departure_time;
            SofiaDateTime.date.setUTCHours(departureTime_value.substring(0, 2));
            SofiaDateTime.date.setUTCMinutes(departureTime_value.substring(2, 4));

            typeVol_value = jsonParse.typeVol;

            sendData(jsonParse, jsonParse.target, jsonParse.href)
        }
    } else if (location.pathname.indexOf("meteotemsi") != -1) {
        if (sessionTemsiValues != null) {
            var jsonParse = JSON.parse(sessionTemsiValues);
            spinnerShow(jsonParse.target);;
            zone_value = jsonParse.zone;
            sendData(jsonParse, jsonParse.target, jsonParse.href)
        }
    } else if (location.pathname.indexOf("meteowintem") != -1) {
        if (sessionWintemValues != null) {
            var jsonParse = JSON.parse(sessionWintemValues);
            spinnerShow(jsonParse.target);
            zone_value = jsonParse.zone;
            typeVol_value = jsonParse.typeVol;
            sendData(jsonParse, jsonParse.target, jsonParse.href)
        }
    } else if (location.pathname.indexOf("notamsearchfir") != -1 ||
        location.pathname.indexOf("notamsearchroute") != -1 ||
        location.pathname.indexOf("notamsearcharea") != -1 ||
        location.pathname.indexOf("notamsearchaero") != -1 ||
        location.pathname.indexOf("notamform") != -1 ||
        //location.pathname.indexOf("prepavol") != -1 ||
        location.pathname.indexOf("meteosearchopmet") != -1 ||
        location.pathname.indexOf("meteosearchtemsi") != -1 ||
        location.pathname.indexOf("meteosearchwintem") != -1) {
      	// Display error page if accessing page directly or during refresh
        if(Object.keys(listProfileReturn_value).length == 0)
       		errorRefresh();
    }
}

function setValDuplicate(valPln) {
    $('#id_flightnav').prop('checked',true);
    $('#id_flightlocal')[0].parentElement.classList.remove("active");
    $('#id_flightnav')[0].parentElement.classList.add("active");
    $('#id_localFlightFields').hide();

    $('.initial-show').addClass('d-none');
    $('.on-navigation-show').removeClass('d-none');
    typeVol_value = "N";

    document.getElementById("id_aerodep_val").value = valPln.flight_adep;
    document.getElementById("id_aerodest_val").value = valPln.flight_ades;
    checkAerodestFormat();
    checkAerodepFormat();
    if (valPln.flight_altn1 != null) {
         if (valPln.flight_altn1 != "") {
            addAeroNav(valPln.flight_altn1.toUpperCase());
         }
    }
    if (valPln.flight_altn2 != null) {
         if (valPln.flight_altn2 != "") {
            addAeroNav(valPln.flight_altn2.toUpperCase());
         }
    }
}

function setValLoad(valProfile) {
	if(valProfile == null || Object.keys(valProfile).length == 0)
		return

	if (textFormatDate == "fr") {
		departure_date = valProfile.departure_date;
		departureDate_value = valProfile.departure_date;
		SofiaDateTime.date.setUTCDate(departureDate_value.substring(0, 2));
		SofiaDateTime.date.setUTCMonth(departureDate_value.substring(3, 5) - 1);
		SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(6));
	} else {
		departure_date = valProfile.departure_date;
		departureDate_value = valProfile.departure_date;
		SofiaDateTime.date.setUTCDate(departureDate_value.substring(8));
		SofiaDateTime.date.setUTCMonth(departureDate_value.substring(5, 7) - 1);
		SofiaDateTime.date.setUTCFullYear(departureDate_value.substring(0, 4));
	}

	departure_time = valProfile.departure_time;
	departureTime_value = valProfile.departure_time;
	SofiaDateTime.date.setUTCHours(departureTime_value.substring(0, 2));
	SofiaDateTime.date.setUTCMinutes(departureTime_value.substring(2, 4));

	if (valProfile.profileType == "AreaAeroPib") {

		typeVol_value = valProfile.typeVol;
		departureDate_value = valProfile.departure_date;
		departureTime_value = valProfile.departure_time;
		route_val = "true" == valProfile.routeVal;

		notam_flight_rules_value = valProfile.traffic;
		notam_durationTime_value = valProfile.duration;
		notam_cylinder_radius_value = valProfile.radius;
		notam_couloir_value = valProfile.width;
		notam_flight_level_lower_value = valProfile.fl_lower;
		notam_flight_level_upper_value = valProfile.fl_upper;
		aerodep_value = valProfile.adep;

		degaList = new Array;
		if (valProfile.alt != "null")
			degaList = valProfile.alt.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');

		document.getElementById("notam_durationTime_route_value").value = notam_durationTime_value;
		document.getElementById("id_cylinder_radius_valL").value = notam_cylinder_radius_value;
		document.getElementById("id_cylinder_radius_valN").value = notam_cylinder_radius_value;
		document.getElementById('id_notam_couloir_val').value = notam_couloir_value;
		document.getElementById("id_notam_vfr").checked = false;
		document.getElementById("id_notam_ifr").checked = false;
		document.getElementById("id_flight_level_lower_val").value = notam_flight_level_lower_value;
		document.getElementById("id_flight_level_upper_val").value = notam_flight_level_upper_value;

		if (notam_flight_rules_value.indexOf("V") > - 1) {
			document.getElementById("id_notam_vfr").checked = true;
		}
		if (notam_flight_rules_value.indexOf("I") > - 1) {
			document.getElementById("id_notam_ifr").checked = true;
		}
		sethiddenvaluesNotamRoute();
		displayLevel(typeVol_value);
		handleRadius(typeVol_value);
		checkHalfTurn();
	} else if (valProfile.profileType == "AreaPib") {

		typeVol_value = valProfile.typeVol;
		departureDate_value = valProfile.departure_date;
		departureTime_value = valProfile.departure_time;
		route_val = "true" == valProfile.routeVal;

		notam_durationTime_value = valProfile.duration;
		notam_flight_level_lower_value = valProfile.fl_lower;
		notam_flight_level_upper_value = valProfile.fl_upper;
		notam_flight_rules_value = valProfile.traffic;
		notam_cylinder_radius_value = valProfile.radius;
		notam_cylinder_center_latitude_value = valProfile.lat;
		notam_cylinder_center_longitude_value = valProfile.long;

		document.getElementById("id_departureDate_notam_fir_val").value = departureDate_value;
		document.getElementById("id_departureTime_notam_fir_val").value = departureTime_value;
		document.getElementById("id_durationTime_notam_fir_search_val").value = notam_durationTime_value;
		document.getElementById("id_flight_level_lower_val").value = notam_flight_level_lower_value;
		document.getElementById("id_flight_level_upper_val").value = notam_flight_level_upper_value;

		document.getElementById("id_notam_vfr").checked = false;
		document.getElementById("id_notam_ifr").checked = false;
		if (notam_flight_rules_value.indexOf("V") > - 1) {
			document.getElementById("id_notam_vfr").checked = true;
		}
		if (notam_flight_rules_value.indexOf("I") > - 1) {
			document.getElementById("id_notam_ifr").checked = true;
		}

		document.getElementById("id_cylinder_center_latitude_val").value = notam_cylinder_center_latitude_value;
		document.getElementById("id_cylinder_center_longitude_val").value = notam_cylinder_center_longitude_value;
		document.getElementById("id_cylinder_radius_val").value = notam_cylinder_radius_value;
	} else if (valProfile.profileType == "AreaPibFir") {
		typeVol_value = valProfile.typeVol;
		departureDate_value = valProfile.departure_date;
		departureTime_value = valProfile.departure_time;
		route_val = "true" == valProfile.routeVal;

		notam_durationTime_value = valProfile.duration;
		notam_flight_level_lower_value = valProfile.fl_lower;
		notam_flight_level_upper_value = valProfile.fl_upper;
		notam_flight_rules_value = valProfile.traffic;

		document.getElementById("id_departureDate_notam_fir_val").value = departureDate_value;
		document.getElementById("id_departureTime_notam_fir_val").value = departureTime_value;
		document.getElementById("id_durationTime_notam_fir_search_val").value = notam_durationTime_value;
		document.getElementById("id_flight_level_lower_val").value = notam_flight_level_lower_value;
		document.getElementById("id_flight_level_upper_val").value = notam_flight_level_upper_value;

		document.getElementById("id_notam_vfr").checked = false;
		document.getElementById("id_notam_ifr").checked = false;
		if (notam_flight_rules_value.indexOf("V") > - 1) {
			document.getElementById("id_notam_vfr").checked = true;
		}

		if (notam_flight_rules_value.indexOf("I") > - 1) {
			document.getElementById("id_notam_ifr").checked = true;
		}

		firList = valProfile.fir.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');

		firList.map(function(e) {
			addFir(e);
		});

	}
	else if (valProfile.profileType == "AeroPib") {
		typeVol_value = valProfile.typeVol;
		departureDate_value = valProfile.departure_date;
		departureTime_value = valProfile.departure_time;
		route_val = "true" == valProfile.routeVal;

		notam_durationTime_value = valProfile.duration;
		notam_flight_rules_value = valProfile.traffic;

		aeroList = valProfile.aero.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');

		document.getElementById("id_departureDate_notam_fir_val").value = departureDate_value;
		document.getElementById("id_departureTime_notam_fir_val").value = departureTime_value;
		document.getElementById("id_durationTime_notam_fir_search_val").value = notam_durationTime_value;

		document.getElementById("id_notam_vfr").checked = false;
		document.getElementById("id_notam_ifr").checked = false;
		if (notam_flight_rules_value.indexOf("V") > - 1) {
			document.getElementById("id_notam_vfr").checked = true;
		}

		if (notam_flight_rules_value.indexOf("I") > - 1) {
			document.getElementById("id_notam_ifr").checked = true;
		}

		for (var i in aeroList) {
			addAero(aeroList[i].toUpperCase(), true);
		}

	} else if (valProfile.profileType == "NarrowRoutePib") {

		typeVol_value = valProfile.typeVol;
		departureDate_value = valProfile.departure_date;
		departureTime_value = valProfile.departure_time;
		route_val = "true" == valProfile.routeVal;

		notam_flight_rules_value = valProfile.traffic;
		notam_durationTime_value = valProfile.duration;
		notam_cylinder_radius_value = valProfile.radiusAD;
		notam_couloir_value = valProfile.width;
		notam_flight_level_lower_value = valProfile.fl_lower;
		notam_flight_level_upper_value = valProfile.fl_upper;

		degaList = new Array;
		if (valProfile.alt != "null")
			degaList = valProfile.alt.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');

		waypoints_array = valProfile.route.replace(/\"/g, '').replace('[', '').replace(']', '').split(',');
		aerodep_value = waypoints_array.shift();
		aerodest_value = waypoints_array.pop();

		if (!route_val) {
			document.getElementById("notam_durationTime_route_value").value = notam_durationTime_value
		} else {
			document.getElementById("id_durationTime_notam_fir_route_val").value = notam_durationTime_value;
			document.getElementById("id_aerodep_notam_val").value = aerodep_value;
			document.getElementById("id_aerodest_notam_val").value = aerodest_value;

			for (var i in waypoints_array) {
				addWaypoint(waypoints_array[i].toUpperCase());
			}

			for (var i in degaList) {
				addAeroNav(degaList[i].toUpperCase());
			}
		}

		document.getElementById("id_cylinder_radius_valN").value = notam_cylinder_radius_value;
		document.getElementById('id_notam_couloir_val').value = notam_couloir_value;
		document.getElementById("id_notam_vfr").checked = false;
		document.getElementById("id_notam_ifr").checked = false;
		document.getElementById("id_flight_level_lower_val").value = notam_flight_level_lower_value;
		document.getElementById("id_flight_level_upper_val").value = notam_flight_level_upper_value;
		// Set date and time only when fields are available (Narrow Route)
		// Do not try to set these values when in Navigation because fields are not available
		if (document.getElementById("id_departureDate_val")) {
			document.getElementById("id_departureDate_val").value = departureDate_value;
		}
		if (document.getElementById("id_departureTime_val")) {
		document.getElementById("id_departureTime_val").value = departureTime_value;
		}
	
		if (notam_flight_rules_value.indexOf("V") > - 1) {
			document.getElementById("id_notam_vfr").checked = true;
		}

		if (notam_flight_rules_value.indexOf("I") > - 1) {
			document.getElementById("id_notam_ifr").checked = true;
		}

		sethiddenvaluesNotamRoute();
		displayLevel(typeVol_value);
		handleRadius(typeVol_value);
		checkHalfTurn();

	}
}

function depositFromPrepa() {
    var pln = {};
    var get = function(id) {
        if (document.getElementById(id) != null) {
            return document.getElementById(id).value.toUpperCase();
        }
        return "";
    }

    pln["flight_eobt"] = get("id_departureTime_val");
    pln["flight_date"] = get("id_departureDate_val");
    pln["flight_date_view"] = sofiaDateTime.getUTCSofiaDate();

    if (typeVol_value == "N") {
        pln["flight_adep"] = get("id_aerodep_val");
        pln["flight_ades"] = get("id_aerodest_val");
        pln["flight_altn1"] = get("id_aeronav1");
        pln["flight_altn2"] = get("id_aeronav2");
    } else if (typeVol_value == "L") {
        pln["flight_adep"] = get("id_aerodeplocal_val");
        pln["flight_ades"] = get("id_aerodeplocal_val");
        pln["flight_altn1"] = get("id_aeronav1");
        pln["flight_altn2"] = get("id_aeronav2");
    } else {
        pln["flight_adep"] = "";
        pln["flight_ades"] = "";
        pln["flight_altn1"] = get("id_alt1");
        pln["flight_altn2"] = get("id_alt2");
    }

    pln["aircraft_id"] = "";
    pln["aircraft_type"] = "";
    pln["aircraft_nb"] = "1";
    pln["aircraft_endurance"] = "";
    pln["aircraft_people"] = "1";
    pln["aircraft_dinghy_nb"] = "0";
    pln["aircraft_dinghy_capacity"] = "";
    pln["aircraft_dinghy_color"] = "";
    pln["aircraft_markings"] = "";
    pln["aircraft_remarks"] = "";
    pln["aircraft_pilot"] = "";
    pln["flight_route"] = "";
    pln["info_nav"] = "";
    pln["info_com"] = "";
    pln["info_dat"] = "";
    pln["info_sur"] = "";
    pln["info_dep"] = "";
    pln["info_dest"] = "";
    pln["info_reg"] = "";
    pln["info_rvr"] = "";
    pln["info_eet"] = "";
    pln["info_sel"] = "";
    pln["info_typ"] = "";
    pln["info_code"] = "";
    pln["info_dle"] = "";
    pln["info_opr"] = "";
    pln["info_altn"] = "";
    pln["info_ralt"] = "";
    pln["info_talt"] = "";
    pln["info_rif"] = "";
    pln["info_rmk"] = "";
    pln["aircraft_equip_ssr"] = "C";
    pln["aircraft_equip_aid"] = "S";
    pln["aircraft_turb"] = "L";
    pln["aircraft_radio"] = "E";
    pln["aircraft_survival"] = "";
    pln["aircraft_jacket"] = "";
    pln["aircraft_dinghy_cover"] = "";
    pln["flight_rules"] = "V";
    pln["flight_type"] = "G";
    pln["flight_level"] = "V";
    pln["flight_speed"] = "N"
    pln["flight_eet"] = "";
    pln["info_sts"] = "";
    pln["info_pbn"] = "";
    pln["info_per"] = "";

    return pln;
}

function send_infoPrepa() {
    var pln = depositFromPrepa();

    pln[':operation'] = "postsaveinsessionpl";
    pln['_charset_'] = "UTF8";
	pln['printDraft'] = "true";
    $.ajax({
        type: "POST",
        url: NODE_SOFIA + "/sofia",
        data: pln,
        dataType: "json",
        success: function(resp) {
            window.location.href= NODE_SOFIA + "/sofia/pages/createfpl.html?action=preparationPage";
        },

        async: true
    });
    return false;
}

/*
* Put button id_createFplFromPrepa enabled or not
* When an user is conected, is enabled.
* when there is no user conected, is disabled.
*/
function isSendFplFromPrepaButtonAvailable() {

    if ((textUser != "anonymous") && (textUser != "") ) {
        $("#id_createFplFromPrepa").removeClass("disabled");
    } else {
        $("#id_createFplFromPrepa").addClass("disabled");
    }
}

   
    function isSaveProfileButtonAvailable() {
	if (  $("#id_saveProfileButton") != null){
	    if ((textUser != "anonymous") && (textUser != "") ) {
	        $("#id_saveProfileButton").removeClass("disabled");
	    } else {
	        $("#id_saveProfileButton").addClass("disabled");
	    }
	}
}