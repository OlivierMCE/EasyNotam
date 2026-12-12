//Verify that text size is between 2 and 30
function verifyTextName(name) {
    var regex = /^([a-zA-ZçñÄÂÀÁäâàáËÊÈÉéèëêÏÎÌÍïîìíÖÔÒÓöôòóÜÛÙÚüûùúµ]+[- ]?){2,30}$/;
    return regex.exec(name) !== null;
}

//Verify that text size is between 30 and 500
function verifyTextMessage(message) {
    return (message.length>=30 && message.length<=1000);
}

//Verify that mail is correct
function verifyMailFormat(mail) {
    var regex = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return regex.exec(mail) !== null;
}

//Verify that phone number is correct
function verifyPhoneFormat(phone) {
    var regex = /^(([+][0-9]{9})|([+][0-9]{11,13})|([0-9]{10}))$/;
    return regex.exec(phone) !== null;
}

//Verify that item from combo box is selected
function verifyComboboxSelected(value){
    return value.length>0;
}

//verify if the dep field is correct
function verifyDepDestAltnFormat(value) {
    var regex = /^((9000|[0-8][0-9][0-5][0-9])[NS](18000|(1[0-7]|0[0-9])[0-9][0-5][0-9])[WE]|([A-Z]{2,3}|[A-Z]{5})(360|(3[0-5]|[0-2][0-9])[0-9])[0-9]{3})$/i;
    return regex.test(value);
}

//verify if a field is matching with OACI code list
function checkOaciCode(field) {
    var OACIlist = txtOACI;
    var obj = Object.values(OACIlist);
        for(var i in obj) {
            if(obj[i].data === field.toUpperCase()) {
                return false;
            }
        }
    return true;
}

//verify if a field is matching with French OACI code list
function checkFrenchOaciCode(field) {
    var OACIlist = txtOACIFr;
    var obj = Object.values(OACIlist);
        for(var i in obj) {
            if(obj[i].data === field.toUpperCase()) {
                return false;
            }
        }
    return true;
}

//verify if a field is matching a foreign OACI code.
function checkForeignOACICode(field) {
    var OACIlist = txtOACI;
    var obj = Object.values(OACIlist);
    var cross = false;
    for(var i in obj) {
        if(obj[i].data === field.toUpperCase()) {
            cross = (obj[i].FR === "NON") ? true : false;
        }
    }
    return cross;
}

// verify if EET field contains only alphanumeric characters.
function validateFmtEetChar(eet) {
    replaceEnterBySpace(eet, eet);
    var regex = /^[A-Z0-9 ]*$/i;
    return regex.exec(eet) !== null;
}

// verify if EET field matching with established constraint.
function validateFmtEet(eet) {
    replaceEnterBySpace(eet, eet);
    var tabEet;
    var fmtValid = Boolean(true);
    var letterDuree = /^[A-Z]{2,5}(2[0-3]|[0-1][0-9])[0-5][0-9]$/i;
    var coordDuree11carac = /^(9000|[0-8][0-9][0-5][0-9])[NS](18000|(1[0-7]|0[0-9])[0-9][0-5][0-9])[WE](2[0-3]|[0-1][0-9])[0-5][0-9]$/i;
    var coordDuree7carac = /^(90|[0-8][0-9])[NS](180|(1[0-7]|0[0-9])[0-9])[WE](2[0-3]|[0-1][0-9])[0-5][0-9]$/i;
    var latitude = /^(90|[0-8][0-9])[NS](2[0-3]|[0-1][0-9])[0-5][0-9]$/i;
    var longitude = /^(180|(1[0-7]|0[0-9])[0-9])[WE](2[0-3]|[0-1][0-9])[0-5][0-9]$/i;

    if ((eet).indexOf(" ") != -1) {
        tabEet = (eet).split(" ");

        for (var i = 0; i < tabEet.length; i++) {
            if(tabEet[i] === '' || letterDuree.test(tabEet[i]) || coordDuree11carac.test(tabEet[i]) || coordDuree7carac.test(tabEet[i]) || latitude.test(tabEet[i]) || longitude.test(tabEet[i])) {
                //do nothing
            } else {
                fmtValid = Boolean(false);
            }
        }

    } else {
        tabEet = eet

        if(tabEet === '' || letterDuree.test(tabEet) || coordDuree11carac.test(tabEet) || coordDuree7carac.test(tabEet) || latitude.test(tabEet) || longitude.test(tabEet)) {
            fmtValid = Boolean(true);
        } else {
            fmtValid = Boolean(false);
        }
    }
    return fmtValid;
}