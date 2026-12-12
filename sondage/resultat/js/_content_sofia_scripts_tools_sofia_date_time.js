class SofiaDateTime {
    constructor() {
        SofiaDateTime.formatDateFr = "DD-MM-YYYY";
        SofiaDateTime.formatDateEn = "YYYY-MM-DD";
        SofiaDateTime.formatDateEAD = "YYYY-MM-DD HHmm";
        SofiaDateTime.formatTime = "HHmm";
        SofiaDateTime.formatTimeU = "HH:mm";
        SofiaDateTime.localFr = "fr";
        SofiaDateTime.localEn = "en";
        SofiaDateTime.date = new Date();
    }

    /*
    * get date time UTC from a date ex : "2018-10-11T15:32:02Z"
    * @ param: date = date as date GMT
    */
    getUTCDateTime(d) {
        return moment(d).utc().format();
    }

    setUTCDateTimeFromEad(s) {
        SofiaDateTime.date = new Date(moment(s, SofiaDateTime.formatDateEAD).utc().format());
    }

    incrementDateMinutes(nb) {
    	SofiaDateTime.date.setTime(SofiaDateTime.date.getTime() + nb*60000);
		
    }

    /*
    * get date time UTC from SAVED date ex : "2018-10-11T15:32:02Z"
    */
    getUTCDateTimeSTD() {
        return moment(SofiaDateTime.date).utc().format();
    }

    /*
    * get date UTC from SAVED date ex : "2018-10-11 15:32"
    */
    getUTCSofiaDateTime() {
        return moment(SofiaDateTime.date).utc().format(this.getFormatDate()+" "+this.getFormatTimeU());
    }

    /*
    * get date UTC from now ex : "2018-10-11 15:32"
    */
    getUTCSofiaDateTimeNow() {
        return moment().utc().format(this.getFormatDate()+" "+this.getFormatTimeU());
    }

    /*
    * get date UTC from SAVED date ex : "2018-10-11"
    */
    getUTCSofiaDate() {
        return moment(SofiaDateTime.date).utc().format(this.getFormatDate());
    }

    getUTCSofiaDateEn() {
        return moment(SofiaDateTime.date).utc().format(SofiaDateTime.formatDateEn);
    }

    /*
    * get date UTC from SAVED date ex : "15:32"
    */
    getUTCSofiaTime() {
        return moment(SofiaDateTime.date).utc().format(this.getFormatTimeU());
    }

    getUTCSofiaTimeHM() {
        return moment(SofiaDateTime.date).utc().format(SofiaDateTime.formatTime);
    }


    /*
    * get format date match local lang ex for en : "YYYY-MM-DD"
    */
    getFormatDate() {
        if (textFormatDate.indexOf(SofiaDateTime.localFr) > -1){
            return SofiaDateTime.formatDateFr;
        }else{
            return SofiaDateTime.formatDateEn;
        }
    }

    /*
    * get format time  : "1500"
    */
    getFormatTime() {
        return SofiaDateTime.formatTime;
    }

    /*
    * get format time  : "15:00"
    */
    getFormatTimeU() {
        return SofiaDateTime.formatTimeU;
    }

    /*
    * get local lang string local lang ex for en : "en"
    */
    getLocalLang() {
        if (textFormatDate.indexOf(SofiaDateTime.localFr) > -1){
            return SofiaDateTime.localFr;
        }else{
            return SofiaDateTime.localEn;
        }
    }

    /*
    * init datePicker and timePicker
    */
    initDateTimePicker() {
        this.initDatePicker();
        this.initTimePicker();
        //$('.input-group.date').next('input').val = this.getUTCSofiaDate();
    }

    convertToEnglishDate(date){
        var partsDate = date.split('-');
        var day = "";
        var month = partsDate[1];
        var year = "";
        if (partsDate[0].length > 2){
                day = partsDate[2];
                year = partsDate[0];
            }else{
                day = partsDate[0];
                year = partsDate[2];
        }

        var englishDate = year+"-"+month+"-"+day;
        return englishDate;

    }

    /*
    * get tooltips according to the language
    */
    getTooltips() {
        if (textFormatDate.indexOf(SofiaDateTime.localFr) > -1){
            return {
                today: "Aller à aujourd'hui",
                clear: 'Supprimer la sélection',
                close: 'Fermer le sélecteur',
                selectMonth: 'Sélectionner le mois',
                prevMonth: 'Mois précédent',
                nextMonth: 'Mois suivant',
                selectYear: "Sélectionner l'année",
                prevYear: 'Année précédente',
                nextYear: 'Année suivante',
                selectDecade: 'Sélectionner la décennie',
                prevDecade: 'Décennie précédente',
                nextDecade: 'Décennie suivante',
                prevCentury: 'Siècle précédent',
                nextCentury: 'Siècle suivant',
                pickHour: 'Sélectionner les heures',
                incrementHour: 'Incrémenter les heures',
                decrementHour: 'Décrémenter les heures',
                pickMinute: 'Sélectionner les minutes',
                incrementMinute: 'Incrémenter les minutes',
                decrementMinute: 'Décrémenter les minutes',
                pickSecond: 'Sélectionner les secondes',
                incrementSecond: 'Incrémenter les secondes',
                decrementSecond: 'Décrémenter les secondes',
                togglePeriod: 'Activer la période',
                selectTime: 'Sélectionner le temps'};
        } else {
            return {
                today: 'Go to today',
                clear: 'Clear selection',
                close: 'Close the picker',
                selectMonth: 'Select Month',
                prevMonth: 'Previous Month',
                nextMonth: 'Next Month',
                selectYear: 'Select Year',
                prevYear: 'Previous Year',
                nextYear: 'Next Year',
                selectDecade: 'Select Decade',
                prevDecade: 'Previous Decade',
                nextDecade: 'Next Decade',
                prevCentury: 'Previous Century',
                nextCentury: 'Next Century',
                pickHour: 'Pick Hour',
                incrementHour: 'Increment Hour',
                decrementHour: 'Decrement Hour',
                pickMinute: 'Pick Minute',
                incrementMinute: 'Increment Minute',
                decrementMinute: 'Decrement Minute',
                pickSecond: 'Pick Second',
                incrementSecond: 'Increment Second',
                decrementSecond: 'Decrement Second',
                togglePeriod: 'Toggle Period',
                selectTime: 'Select Time'};
        }
    }

    /*
    * init datePicker with saved date, local lang and local date format
    */
    initDatePicker() {
    	var blockDate = new Date();
    	blockDate = new Date(this.getUTCDateTime(new Date()).replace("Z", "")).setHours(0,0,0,0);
        if( $('.input-group.date').length ) {
           if (textFormatDate.indexOf(SofiaDateTime.localFr) > -1){
                $('.input-group.date').datetimepicker({
                    locale: this.getLocalLang(),
                    format: this.getFormatDate(),
                    showTodayButton: true,
                    defaultDate: this.getUTCDateTime(SofiaDateTime.date).replace("Z", ""),
                    ignoreReadonly: true,
                    widgetPositioning:{
                        horizontal: 'left',
                        vertical: 'bottom'
                    },
                    minDate: blockDate,
                    keepInvalid: true,
                    icons : {
                        time: 'icon-clock',
                        date: 'icon-calendar',
                        up: 'icon-arrow-up',
                        down: 'icon-arrow-down',
                        previous: 'icon-arrow-left',
                        next: 'icon-arrow-right',
                        today: 'btn-today',
                        close: 'icon-close'
                    },
                    tooltips : this.getTooltips()
                }).on("dp.change", function (e) {
					// Ne mets à jour le SofiaDateTime que s'il est supérieur ou égal à la date courante					
                    if(e.date >= blockDate){
	                    SofiaDateTime.date.setUTCDate(e.date.date());
	                    SofiaDateTime.date.setUTCMonth(e.date.month());
	                    SofiaDateTime.date.setUTCFullYear(e.date.year());
                    }					
                });
           } else {
                $('.input-group.date').datetimepicker({
                locale: this.getLocalLang(),
                format: this.getFormatDate(),
                showTodayButton: true,
                defaultDate: this.getUTCDateTime(SofiaDateTime.date).replace("Z", ""),
                ignoreReadonly: true,
                keepInvalid: true,
                widgetPositioning:{
                    horizontal: 'left',
                    vertical: 'bottom'
                },
                minDate: blockDate,
                icons : {
                    time: 'icon-clock',
                    date: 'icon-calendar',
                    up: 'icon-arrow-up',
                    down: 'icon-arrow-down',
                    previous: 'icon-arrow-left',
                    next: 'icon-arrow-right',
                    today: 'btn-today_en',
                    close: 'icon-close'
                },
                tooltips : this.getTooltips()
            }).on("dp.change", function (e) {
				// Ne mets à jour le SofiaDateTime que s'il est supérieur ou égal à la date courante					
                if(e.date >= blockDate){				
	                SofiaDateTime.date.setUTCDate(e.date.date());
	                SofiaDateTime.date.setUTCMonth(e.date.month());
	                SofiaDateTime.date.setUTCFullYear(e.date.year());
                }
            });
           }
        }
    }


    initTimePicker() {
        if( $('.input-group.time').length ) {
            $('.input-group.time').datetimepicker({
                locale: this.getLocalLang(),
                format: this.getFormatTime(),
                defaultDate: this.getUTCDateTime(SofiaDateTime.date).replace("Z", ""),
                ignoreReadonly: true,
                widgetPositioning:{
                    horizontal: 'left',
                    vertical: 'bottom'
                },
                icons : {
                    time: 'icon-clock',
                    date: 'icon-calendar',
                    up: 'icon-arrow-up',
                    down: 'icon-arrow-down',
                    previous: 'icon-arrow-left',
                    next: 'icon-arrow-right',
                    close: 'icon-close'
                },
                tooltips : this.getTooltips()
            }).on("dp.change", function (e) {
                SofiaDateTime.date.setUTCHours(e.date.hour());
                SofiaDateTime.date.setUTCMinutes(e.date.minute());
            });
        }
    }

}

var sofiaDateTime = new SofiaDateTime();