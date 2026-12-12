/**
* Define a Snowtam object
**/
var Snowtam = function(tamMessage){

    /**
    * The identifier of the snowtam
    **/
    this.id = tamMessage.tamid;
    /**
    * The code of the concerned aerodrome
    **/
    this.location = tamMessage.taMloc;
    /**
    * The date of the observation
    **/
    this.itemB = tamMessage.tamItemB;
    /**
    * The list of all items
    **/
    this.allItems = tamMessage.tamItemList.tamItem;
    /**
    * The aixm message
    **/
    this.messageAixMType = tamMessage.tamMessageAIXMType;
    /**
    * The identifier of the country
    **/
    this.nationalLetter = tamMessage.tamNationalLetter;
    /**
    * The year of creation
    **/
    this.year = tamMessage.tamYear;

}

/**
* Returns a date string formated MMddhhmm
**/
Snowtam.prototype.getItemB =function (){
	
	var itemMonth = (String(this.itemB.month).length == 1) ? "0" + this.itemB.month : this.itemB.month;
	var itemDay = (String(this.itemB.day).length == 1) ? "0" + this.itemB.day : this.itemB.day;
    var itemBHour = (String(this.itemB.hour).length == 1) ? "0" + this.itemB.hour : this.itemB.hour;
    var itemBMinute = (String(this.itemB.minute).length == 1) ? "0" + this.itemB.minute : this.itemB.minute;
    
    return `${itemMonth}${itemDay}${itemBHour}${itemBMinute}`
}

/**
* Return a li tag with the location as test
**/
Snowtam.prototype.getLocationHTML = function() {
    return `<li><small class="d-block">${this.location}</small></li>`;
}

/**
* Returns the SWAA message
**/
Snowtam.prototype.getSWAA = function() {
    return this.messageAixMType + this.nationalLetter
}

/**
* Returns the title of the snowtam
* The title is containing the SWAA, the location and the itemB of the notam
**/
Snowtam.prototype.getTitleHTML = function() {
    return `<li>
                <small class="d-block h6 tempstyle">SNOWTAM - ${this.getSWAA()} ${this.location} ${this.getItemB()}
                 </small>
             </li>`
}

/**
* Returns the items list as an HTML list
**/
Snowtam.prototype.getAllItemsHTML = function() {
    var allItemsHTML = "";
    this.allItems.forEach(function(item, index) {
        allItemsHTML += `<li><small class="d-block notam-text">${item}</small></li>`
		if (item == "") {
			allItemsHTML += "<br>"
		}
    })

    return allItemsHTML;
}

/**
* Returns a snowtam section as HTML
**/
Snowtam.prototype.getSnowtamSection = function() {
    return `<div class="form-check">
            <input id="id_snowtam_checkbox_${this.id}" class="d-block form-control" type="checkbox" checked="checked">
            <label class="form-text" for="id_snowtam_checkbox_${this.id}"></label>
            <div style="display: none;">${this.id}</div>
        </div>
        ${this.getTitleHTML()}
        ${this.getAllItemsHTML()}`
}

/**
* Return the identifier of the checkbox
**/
Snowtam.prototype.getCheckboxId = function() {
    return `id_snowtam_checkbox_${this.id}`;
}
