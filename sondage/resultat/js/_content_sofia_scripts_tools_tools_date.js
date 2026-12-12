var formatDateFr = "DD-MM-YYYY";
var formatDateEn = "YYYY-MM-DD";
var formatTime = "HHmm";
var formatTimeU = "HH:mm";
var localFr = "fr";
var localEn = "en";
var sofiaDateTime = new SofiaDateTime();

//RFA - 08/10/2018 return date format
function getFormatDate(){
    if (textFormatDate.indexOf(localFr) > -1){
        return formatDateFr;
    }else{
        return formatDateEn;
    }
}



 function getFormatDateTimeU(){
     if (textFormatDate.indexOf(localFr) > -1){
         return formatDateFr+" "+formatTimeU;
     }else{
         return formatDateEn+" "+formatTimeU;
     }
 }

function getDateTimeUTC(idDate, idTime){
    var dateTimeUTC = moment(document.getElementById(idDate).value.slice(0, 10) + " "
        + document.getElementById(idTime).value.slice(0, 2) + ":"
        + document.getElementById(idTime).value.slice(2, 4), getFormatDateTimeU()).format();
    return dateTimeUTC;
}

function getDateTimeUTCNow(){
    var dateTimeUTC = moment().utc().format(/*getFormatDateTimeU()*/);
    return dateTimeUTC;
}

function getDateUTC(){
    var dateUTC = moment().utc().format(getFormatDate());
    return dateUTC;
}

function getTimeUTC(){
    var timeUTC = moment().utc().format(formatTimeU);
    return timeUTC;
}

function getISODateString(){
    var dateUTC = moment().utc().format(getFormatDate()+" "+formatTimeU);
   return dateUTC;
}
/** Converts a string french formatted date into an english formatted date
 * @date, the date to convert
 **/
function convertToEnglishDate(date){
    if(isFrenchFormattedDate(date)){
        var [day, month, year] = date.split('-');
            return `${year}-${month}-${day}`;
    }
   return date;
}

/** Converts a string english formatted date into an french formatted date
* @date, the date to convert
**/
function convertToFrenchDate(date){
    if(isEnglishFormattedDate(date)){
        var [year, month, day] = date.split('-');
            return `${day}-${month}-${year}`;
    }
    return date;
}

function getUTCDateFromDateTime(date,time){
    return date+" "+time.slice(0,2)+":"+time.slice(2,4)
}

function getUTCDateFromDateTimeP(date,time){
    return moment(date+" "+time.slice(0,2)+":"+time.slice(2,4), getFormatDateTimeU()).format();
}



/*
* sort date now to old
*/
function sortDate(arr) {
arr.sort(function(a,b) {
 var a = a.date.split('-');
  var b = b.date.split('-');
     return new Date(b[2], b[1] - 1,b[0])- new Date(a[2], a[1] - 1, a[0]);
 });
}


/*
*  set date format : for now: YYYY-MM-DD HH:MM
* @param: d = date as string
* @param t = time as string
*/
function setISODateString(d, t) {
    var date = new Date(Date.parse(d));

    if(t) {
    date.setHours(t.slice(0,2));
        date.setMinutes(t.slice(2, t.length + 1));
    }

        return date.getFullYear() + '-'
            + format(date.getMonth()+1) + '-'
            + format(date.getDate()) + ' '
            + format(date.getHours()) + ':'
            + format(date.getMinutes());
}

/*
* set date from a JSON format DD MM YYYY HH:MM
* @ param: d = date
*/

function setDateFromJson(d) {
    var date = d.slice(0, 11);
    var day = date.slice(0, 2);
    var month = date.slice(2, 6);
    var year = date.slice(6, 11);

    date = year + month + day;
    date = date.replace(/\s+/g,"-");

    var time = d.slice(10, d.length + 1);
    time.replace(':', '');

    return date + ' ' + time;
}

/*
* Add 0 before month, hours and seconds if just one number
*/
function format(n){return n < 10 ? '0' + n : n}

/*
* get date from a string format YYYY-MM-DD or DD-MM-YYYY
* @ param: date = date as string
*/
function getDateFromString(date){
    var partsDate = date.split('-');
    var month = partsDate[1];
    var day = "";
    var year = "";
    if (partsDate[0].length === 2){
        day = partsDate[0];
        year = partsDate[2];
    }else{
        day = partsDate[2];
        year = partsDate[1];
    }
}
/**
* Convert A GMT string date into a string formatted date
* @date, the date to convert
* @language, the language to use
**/
function getDateStringFromDate(date, language) {
    var r = /\d+/g;
    var date = [];
    sofiaDateTime.getUTCDateTimeSTD().match(r).map(d => date.push(d))
    var [year, month, day] = date;
    if(language == localFr){
        return `${day}-${month}-${year}`;
    }

    if(language == localEn) {
        return `${year}-${month}-${day}`;
    }

}

/**
* Checks if the given date is a french formatted date
* @date, the date to check
**/
function isFrenchFormattedDate(date) {
    var regex = /[0-9]{2}\-[0-9]{2}\-[0-9]{4}/;
    return regex.test(date)
}

/**
* Checks if the given date is an english formatted date
* @date, the date to check
**/
function isEnglishFormattedDate(date) {
    var regex = /[0-9]{4}\-[0-9]{2}\-[0-9]{2}/;
    return regex.test(date)
}

/**
* Convert a non formated datetime string in a formated datetime string depending on the current language
**/
function getDateTimeFromString(dateString) {
    var date = dateString.slice(0,dateString.indexOf("T")) +
                          " " + dateString.slice(dateString.indexOf("T") + 1, dateString.indexOf(".") - 3) ;

    if (~textFormatDate.indexOf(localFr)){
        var [year, month, rest] = date.split("-");
        var [day, rest] = rest.split(" ");
        var [hour, minute] = rest.split(":")
        return `${day}-${month}-${year} ${hour}:${minute}`;
    }

    return date;
}

/**
* Sets the SofiaDateTime object value
**/
function setSofiaDateTime(flightPlan){
    if(isFrenchFormattedDate(flightPlan.flight_date)){
        sofiaDateTime.setUTCDateTimeFromEad(convertToEnglishDate(flightPlan.flight_date) + " " + flightPlan.flight_eobt);
    } else {
        sofiaDateTime.setUTCDateTimeFromEad(flightPlan.flight_date + " " + flightPlan.flight_eobt);
    }
}

var DurationInMillisecond = function(days, hours, minutes, seconds) {
    this.days = (days != undefined) ? days : 0;
    this.hours = (hours != undefined) ? hours : 0;
    this.minutes = (minutes != undefined) ? minutes : 0;
    this.seconds = (seconds != undefined) ? seconds : 0;
}

DurationInMillisecond.prototype.getDuration = function() {
    var duration = 1;
    var durationVal = {"days": 1, "hours": 24, "minutes": 60, "seconds": 60};
    var myduration = this;
    var minder = false;
    var i = 1;
    Object.keys(myduration).forEach( function(key, index) {
        if (myduration[key] == 0 && !minder ){
            i = 1
        } else if (minder && myduration[key]==0){
            i = durationVal[key]
        } else {
            i = myduration[key];
            minder = true
        };
    duration = duration * i;
    })
    return duration != 1 ? duration * 1000 : 0;
}

DurationInMillisecond.prototype.reset = function() {
    this.days = 0;
    this.hours = 0;
    this.minutes = 0;
    this.seconds = 0;
    return this;
}

DurationInMillisecond.prototype.setDays = function(days) {
    this.days = days;
    return this;
}

DurationInMillisecond.prototype.setHours = function(hours) {
    this.hours = hours;
    return this;
}

DurationInMillisecond.prototype.setMinutes = function(minutes) {
    this.minutes = minutes;
    return this;
}

DurationInMillisecond.prototype.setSeconds = function(seconds) {
    this.seconds = seconds;
    return this;
}
