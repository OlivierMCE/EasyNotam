var totalFieldValid = 6;
var nbFieldValid = 0;
var isConnected = false;

$(document).ready(function() {
	$("#form_login").on("submit", function(e) {
        e.preventDefault();
        sendFormLogin();
    });

    $("#id_modalLogin").on("keyup", function(e) {
        if (13 === e.which) {
             if ($('#browseTab').hasClass("active")) {
                 //Not asked
                 //sendFormUser();
             }
         }
    });

    //Case if user paste a field or use autofill on mobile device, removing all space character.
   $("#id_username_log").on("change", function(e) {
        var elementUsername = e.target;
        elementUsername.value = elementUsername.value.replace(/\s/g, '');
    });
   
   $('#id_mail').on("change", function(e) {
	   var elementMail = e.target;
       elementMail.value = elementMail.value.replace(/\s/g, '');
       var errorExistingMail = document.getElementById("id_resultCreatelog").innerHTML;
       if (errorExistingMail === errorMailAlreadyExisting) {
            document.getElementById("id_resultCreatelog").style.display = "none";
       }
   });
});

$(document).click(function(event) {
 //Fonction qui ferme les modals lorsqu'on clique en dehors
    if (!$(event.target).closest("#selectedLang, #dropdownBtn3").length) {
        if ($('#selectedLang').hasClass('show')) {
            $('#selectedLang').removeClass('show');
        }
    }
    if (!$(event.target).closest("#connectedUser, #dropdownBtn2").length) {
        if ($('#connectedUser').hasClass('show')) {
            $('#connectedUser').removeClass('show');
        }
    }
});

function sendFormLogin() {
    var b_inputError = false;
    var valName = document.getElementById("id_username_log").value.trim().toLowerCase();
    var valPassword = document.getElementById("id_password_log").value;

    if (valName != "" && valPassword != "") {
        if (verifMail(valName) == false){
            b_inputError = true;
            $("#id_username_log").addClass("is-invalid");
        }

        if (verifTxtPass(valPassword) == false) {
            b_inputError = true;
            $("#id_password_log").addClass("is-invalid");
        }


        if (b_inputError == false) {
            isFirstLogin(valName,valPassword);
        } else {
            document.getElementById("id_resultCreation").innerText = "";
            document.getElementById("id_password_log").value = "";
        }
    } else {
        document.getElementById("id_resultCreation").innerText = errorInput;
       document.getElementById("id_password_log").value = "";
    }
}

function userConnectedMenu() {
    $('#selectedLang').removeClass('show');
    if ($('#connectedUser').hasClass('show')) {
        $('#connectedUser').removeClass('show');
   } else {
        $('#connectedUser').addClass('show');
        $('#dropdownBtn2').attr('data-target', '');
        $('#dropdownBtn').attr('data-target', '');
   }

}

function reinitLangMenu(lang) {
    $('#connectedUser').removeClass('show');
    if ($('#selectedLang').hasClass('show')) {
        $('#selectedLang').removeClass('show');
    } else {
        $('#selectedLang').addClass('show');
        $('#dropdownBtn3').attr('data-target', '');
        if (lang[1].id.indexOf("id_imgfr")>-1){
            document.getElementById('id_langfr').classList.add("active");
            document.getElementById('id_langen').classList.remove("active");
        }else{
            document.getElementById('id_langfr').classList.remove("active");
            document.getElementById('id_langen').classList.add("active");
        }


    }
}

function reinitModal() {

    if(textUser !== "anonymous") {
        return userConnectedMenu();
    }

    document.getElementById('div_username').style.display = 'block';
    document.getElementById('div_password').style.display = 'block';
    document.getElementById('but_login').style.display = 'block';
    document.getElementById('errorCGU').style.display = 'none';

    document.getElementById("id_resultCreation").innerText = "";
    document.getElementById("id_resultCreatelog").innerText =  "";
    document.getElementById("id_password_log").value = "";
    document.getElementById("id_username_log").value = "";
    document.getElementById("id_name").value = "";
    document.getElementById("id_lastname").value = "";
    document.getElementById("id_mail").value = "";
    document.getElementById("id_password").value = "";
    document.getElementById("id_password_confirmation").value = "";
    document.getElementById("id_phone").value = "";
    document.getElementById("accept_CGU").checked = false;

    $("#id_password_log").removeClass("is-invalid");
    $("#id_password_log").closest("div").removeClass("has-error");
    $("#id_username_log").removeClass("is-invalid");
    $("#id_username_log").closest("div").removeClass("has-error");
    $("#id_name").removeClass("is-invalid");
    $("#id_name").closest("div").removeClass("has-error");
    $("#id_lastname").removeClass("is-invalid");
    $("#id_lastname").closest("div").removeClass("has-error");
    $("#id_mail").removeClass("is-invalid");
    $("#id_mail").closest("div").removeClass("has-error");
    $("#id_password").removeClass("is-invalid");
    $("#id_password").closest("div").removeClass("has-error");
    $("#id_password_confirmation").removeClass("is-invalid");
    $("#id_password_confirmation").closest("div").removeClass("has-error");
    $("#id_phone").removeClass("is-invalid");
    $("#id_phone").closest("div").removeClass("has-error");
    $("#accept_CGU").removeClass("is-invalid");
    $("#accept_CGU").closest("div").removeClass("has-error");
}

function connexionUserHome(){
    if ((textUser == "anonymous") || (textUser == "") ) {
        $("#id_but_fpl").prop("disabled",true);
        $("#id_but_express").prop("disabled",true);
        $('#id_but_connexion3').prop("disabled", false);
        window.dispatchEvent(stopTimerEvent);
    }else{
        if(!!document.getElementById("id_but_conexion2")){
            document.getElementById("id_but_conexion2").innerText = textUser;
        }
        $('#id_but_connexion3').prop("disabled", true);
        document.getElementById("id_login_mobile").innerText = textUser;
        $("#id_but_fpl").prop("disabled",false);
        $("#id_but_express").prop("disabled",false);
        window.dispatchEvent(startTimerEvent);
    }
}

function connexionUser() {
    if ((textUser != "anonymous") && (textUser != "") ) {
        if(!!document.getElementById("id_but_conexion")){
                document.getElementById("id_but_conexion").innerText = textUser;
        }
        if(!!document.getElementById("id_but_conexion2")){
            document.getElementById("id_but_conexion2").innerText = textUser;
        }
        document.getElementById("id_login_mobile").innerText = textUser;
        $("#id_prepalink").removeClass("disabled");
        $('#id_but_connexion3').prop("disabled", false);
        window.dispatchEvent(startTimerEvent);
    } else{
        $("#id_prepalink").addClass("disabled");
        $('#id_but_connexion3').prop("disabled", true);
        window.dispatchEvent(stopTimerEvent);
    }
}

function sendFormUser() {
    var b_inputError = false;

    var valLastname = document.getElementById("id_lastname").value;
    if (verifTxtName(valLastname) == false) {
        b_inputError = true;
        $("#id_lastname").addClass("is-invalid");
    }

    var valName = document.getElementById("id_name").value;
    if (verifTxtName(valName) == false) {
        b_inputError = true;
        $("#id_name").addClass("is-invalid");
    }

    var valMail = document.getElementById("id_mail").value.trim().toLowerCase();
    if (verifMail(valMail) == false) {
        b_inputError = true;
        $("#id_mail").addClass("is-invalid");
    }

    var valPassword = document.getElementById("id_password").value;
    if (verifTxtPass(valPassword) == false) {
        b_inputError = true;
        $("#id_password").addClass("is-invalid");
    }

    var valPasswordConfirmation = document.getElementById("id_password_confirmation").value;
    if (verifTxtPass(valPasswordConfirmation) == false || valPasswordConfirmation != valPassword) {
        b_inputError = true;
        $("#id_password_confirmation").addClass("is-invalid");
    }

    var valPhone = document.getElementById("id_phone").value;
    if (verifyPhoneFormat(valPhone) == false) {
        b_inputError = true;
        $("#id_phone").addClass("is-invalid");
    }

    var valCGU = document.getElementById("accept_CGU").checked;
    if (verifChkCGU(valCGU) == false) {
        b_inputError = true;
        $("#accept_CGU").addClass("is-invalid");
        document.getElementById('errorCGU').style.display = 'block';
    }

    if (valMail != "" && valPassword != "" && valPasswordConfirmation != "" &&
        valLastname!= "" && valName!= "" && valPhone!= "") {
        if (b_inputError == false){
        // test input form

            $.ajax({
                type: 'POST',
                url: NODE_SOFIA + '/sofia',
                data: {':operation' : 'postusermanagement', '_charset_': "UTF-8",
                profile_mail:valMail, password:valPassword, profile_lastname:valLastname, profile_name:valName, profile_phone:valPhone},
                dataType: 'json',
                success: function(data){
                   loginCpt(valMail,valPassword);
                },
                error: function(data){
                    var jsonobj = data.responseJSON["status.message"];
                    document.getElementById('id_resultCreatelog').innerHTML = jsonobj;
                    document.getElementById("id_resultCreatelog").style.display = "block";
                    document.getElementById("id_password").value = "";
                    document.getElementById("id_password_confirmation").value = "";
                },
                async:true
            });
        }
    } else {
        document.getElementById('id_resultCreatelog').innerHTML = errorInput;
        document.getElementById("id_password").value = "";
        document.getElementById("id_password_confirmation").value = "";
    }

}

function verifMail(valMailTest) {
    var valRet = false;
    var regex = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return regex.exec(valMailTest) !== null;
}

function verifTxtName(valMailTest) {
    var valRet = false;
    
    var regex = /^([a-zA-ZçñÄÂÀÁäâàáËÊÈÉéèëêÏÎÌÍïîìíÖÔÒÓöôòóÜÛÙÚüûùúµ]+[- ]?){2,30}$/;
    return regex.exec(valMailTest) !== null;
}

function verifTxtPass(valMailTest) {
    var valRet = false;
    var regex = /^((?=.*\d)(?=.*[a-z])(?=.*[A-Z])|(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_])|(?=.*\d)(?=.*[a-zA-Z])(?=.*[\W_]))([a-zA-Z\d\W_]{8,16})$/;
    return regex.exec(valMailTest) !== null;
}

function verifTxtConfirmPass(valPasswordConfirmation) {
    var valRet = false;
    var valPassword = document.getElementById("id_password").value;
    if (valPassword == valPasswordConfirmation){
        return true;
    } else {
        return false;
    }
}

function verifChkCGU(valChkCGU) {
    return valChkCGU;
}

function checkFormFieldProfile(field, fn, value) {
    if (value != "") {
        if (!fn(value)) {
            $(field).closest("div").addClass("has-error");
            $(field).closest("div").removeClass("has-success");
            $(field).addClass("is-invalid");
        } else {
            $(field).closest("div").removeClass("has-error");
            $(field).closest("div").addClass("has-success");
            $(field).removeClass("is-invalid");
        }
    }

    var tabCreation = document.querySelector("#browseTab");
    var error = tabCreation.querySelectorAll("input.is-invalid");
    if (error.length === 0) {
        document.getElementById("id_resultCreatelog").innerText = "";
    }
    return false
}

function checkFormCheckboxProfile(field, fn, value) {
   	var tabCreation = document.querySelector("#browseTab");
    var error = tabCreation.querySelectorAll("input.is-invalid");
    if (error.length !== 0) {
	    if (!fn(value)) {
	        $(field).closest("div").addClass("has-error");
	        $(field).closest("div").removeClass("has-success");
	        $(field).addClass("is-invalid");
	        document.getElementById('errorCGU').style.display = 'block';
	    } else {
	        $(field).closest("div").removeClass("has-error");
	        $(field).closest("div").addClass("has-success");
	        $(field).removeClass("is-invalid");
	        document.getElementById('errorCGU').style.display = 'none';
	    } 
	}
    tabCreation = document.querySelector("#browseTab");
    error = tabCreation.querySelectorAll("input.is-invalid");
    if (error.length === 0) {
        document.getElementById("id_resultCreatelog").innerText = "";
    }
}

function isFirstLogin(valName,valPassword){
    $.ajax({
            type: 'POST',
            url: NODE_SOFIA + '/sofia',
            data: {':operation' : 'postisfirstlogin' , 'email' : valName, 'password' : valPassword},
            dataType: 'json',
            success: function(data){
                if (data["status.message"].includes("succes")){
                    loginCpt(valName,valPassword);
					// After a log in success, remove all the PDF files of the given user name to reset the flight record
					$.ajax({
            			type: 'POST',
            			url: NODE_SOFIA + '/sofia',
            			data: {
            				':operation': "postdeleteAllPdfOperation",
							'username': valName
            			},
            			dataType: 'json',
            			success: function() {},
            			error: function(){},
            			async:true
    				});
                }else{
                    document.getElementById("id_resultCreation").innerText = data["status.message"];
                    document.getElementById("id_password_log").value = "";
                }
            },
            error: function(data){
                if (data.responseJSON["status.message"].includes("succes")){
                    loginCpt(valName,valPassword);
                }else{
                    document.getElementById("id_resultCreation").innerText = data.responseJSON["status.message"];
                    document.getElementById("id_password_log").value = "";
                }
            },
            async:true
     });
}

function loginCpt(valName,valPassword) {
    
        var re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        
        if (re.test(valName) == true) {
            $.ajax({
                type: 'POST',
                url: NODE_SOFIA + '/j_security_check',
                data:  {j_username: valName, j_password: valPassword, j_validate: false, '_charset_': "UTF-8"},
                dataType: 'json',
                success: function(data){
                    location.reload();
                },
                error: function(data){
                    if (data.status == 200){
                        location.reload();
                    } else if (data.status == 0){
                          location.reload();
                    } else {
                        document.getElementById("id_resultCreation").innerText = errorIdMp;
                        document.getElementById("id_password_log").value = "";
                    }
                },
                async: false
            });
        } else {
            document.getElementById("id_resultCreation").innerText = errorId;
            document.getElementById("id_password_log").value = "";
        }
}

function logout(nodeSofia){
	// Send a request to remove all the PDF files for the current connected user
	$.ajax({
    	type: 'POST',
        url: NODE_SOFIA + '/sofia',
        data: {
        	':operation': "postdeleteAllPdfOperation",
			'username': window.textUser
        },
        dataType: 'json',
        success: function() {},
        error: function(){},
        async:false
    });
    var privatePages = ['createfpl.html', 'myfpl.html', 'summary.html', 'select.html', 'fplfull.html','account.html','initpwd.html', 'myaircraft.html','myprofile.html'];
    var slingLogOut = "/system/sling/logout?resource=";
    var redirection = "/sofia/pages/homepage.html";
    var link = (nodeSofia == null)?"":nodeSofia;
    var pathname = window.location.pathname;
    var pathnameSplit = pathname.split('/');
    if (pathnameSplit.length > 0){
        var currentPage = pathnameSplit[pathnameSplit.length - 1];
        if (privatePages.includes(currentPage)){
            redirection = link+"/sofia/pages/homepage.html";
        }else{
            redirection = pathname;
        }
    }else{
        redirection = link+"/sofia/pages/homepage.html";
    }
    document.location.href=link+slingLogOut+redirection;
}
function sendFormForgotPassword() {
    var b_inputError = false;
    var valId = document.getElementById("id_username_log").value.toLowerCase();
    document.getElementById("id_resultCreation").innerText = "";

    if (valId != "") {
        if (verifMail(valId) == false){
            b_inputError = true;
            $("#id_username_log").addClass("is-invalid");
        }

        if (b_inputError == false) {
            resetPwd(valId);
        } else {
            document.getElementById("id_resultCreation").innerText = "";
            document.getElementById("id_password_log").value = "";
        }
    } else {
       document.getElementById("id_resultCreation").innerText = mailMissing;
       document.getElementById("id_password_log").value = "";
    }
}

function resetPwd(valId) {

        var re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

        if (re.test(valId) == true) {
                    $.ajax({
                        type: 'POST',
                        url: NODE_SOFIA + '/sofia',
                        data: {':operation' : 'postaskreinitpass' , 'email' : valId},
                        dataType: 'json',
                        success: function(data){
                           document.getElementById("id_resultCreation").innerText = mailSuccess;
                           document.getElementById("id_username_log").value = "";
                        },
                        error: function(data){
                            var msg = data.responseJSON["status.message"];
                            var code = data.responseJSON["status.code"];
                            if(code == 404){
                                document.getElementById("id_resultCreation").innerText = msg;
                            }
                            if(code == 500) {
                                displayErrorModal(msg);
                            }
                        },
                        async:true
                 });
        } else {
            document.getElementById("id_resultCreation").innerText = errorId;
        }
}

function reinitpass(){
    var b_inputError = false;

    var valPassword = document.getElementById("id_password").value;
    if (verifTxtPass(valPassword) == false) {
        b_inputError = true;
        $("#id_password").addClass("is-invalid");
    }

    var valPasswordConfirmation = document.getElementById("id_password_confirmation").value;
    if (verifTxtPass(valPasswordConfirmation) == false || valPasswordConfirmation != valPassword) {
        b_inputError = true;
        $("#id_password_confirmation").addClass("is-invalid");
    }

    var mail = $_GET("mail");
    var key = $_GET("key");

    if (valPassword != "" && valPasswordConfirmation != "" && mail != "" && key != "") {
            if (!b_inputError){
                $.ajax({
                    type: 'POST',
                    url: NODE_SOFIA + '/sofia',
                    data: {':operation' : 'postreinitpass' , 'email' : mail , 'key' : key , 'pass' : valPassword  },
                    dataType: 'json',
                    success: function(data){
                        $("#modalinitpwd").modal("show");
                        setTimeout(function() {
                            logout(NODE_SOFIA);
                        }, 5000);
                    },
                    error: function(data){
                        var resp = data.responseJSON["status.message"];
                        document.getElementById("id_error_init_pass").innerText = resp;
                    },
                    async:true
                });
            }
    }
}

function cleanError() {
     var select = document.getElementById("id_modalError");
     select.innerHTML = "";

     document.getElementById('id_close_modal_error').addEventListener('click', function(){
        document.getElementById("id_modalError").innerHTML = "";
     });

     select= document.getElementById('id_modal_error_footer');
     select.innerHTML = "";

     select = document.getElementById('modalError');
     select.style.display = "none";
     select.style.backgroundColor = "rgba(0,0,0,0)";
     select.classList.add("fade");
 }

function displayErrorModal(content) {
    var selectedElement = document.getElementById('modalError');
    selectedElement.style.backgroundColor = "rgba(0,0,0,0)";
    selectedElement.classList.remove("fade");
    selectedElement = document.getElementById('modal-error-content');
    selectedElement.style.backgroundColor = "rgba(255, 255, 255, 1)";


    selectedElement = document.getElementById('id_close_modal_error')
    selectedElement.addEventListener('click', cleanError);

    selectedElement = document.getElementById('id_modalError');
    selectedElement.innerHTML = content;
    selectedElement = document.getElementById('id_modal_error_footer');

    var newElement = document.createElement('input');
    newElement.setAttribute('type', 'button');
    newElement.setAttribute('aria-label', "Close");
    newElement.setAttribute('value', titleFermer);
    newElement.setAttribute('data-dismiss', 'modal');
    newElement.addEventListener('click', cleanError);
    newElement.classList.add('btn');
    newElement.classList.add('btn-secondary');
    newElement.classList.add('btn-sm');

    newElement.style.padding = "5px 10px";
    selectedElement.appendChild(newElement);

    selectedElement = document.getElementById('modalError');
    selectedElement.style.display= 'block';
    selectedElement.style.transition = "background-color 0.15s linear";
    selectedElement.style.backgroundColor = "rgba(0,0,0,0.5)";
    selectedElement.style.zIndex = 10000;

}