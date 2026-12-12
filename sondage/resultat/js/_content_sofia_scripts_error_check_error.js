
function checkErrorField(field, fn) {
    var required = field.required
    var value = field.value;
    var valid = fn(value);
    var error = false;
    if (required){
        error = (valid && value.length>0)?removeErrorField(field):addErrorField(field);
    }else{
        error = (value.length>0)?((valid)?removeErrorField(field):addErrorField(field)):(removeErrorField(field));
    }
    return error;
}

/*
* this function add field on error state
*/
function addErrorField(field){
    $(field).parent().addClass("has-error");
    $(field).parent().removeClass("has-success");
    $(field).parent().addClass("is-invalid");
    $(field).addClass("is-invalid");
    return true;
}

/*
* this function add field on success state
*/
function removeErrorField(field){

	$(field).parent().parent().removeClass("has-error");
	$(field).parent().removeClass("has-error");
    $(field).parent().removeClass("is-invalid");
    $(field).parent().addClass("has-success");
	$(field).parent().children().each(function(){
	    if(! $(this).hasClass("invalid-feeback")){
	        $(this).removeClass("is-invalid")
            	        $(this).removeClass("has-error")
            	        $(this).addClass("has-success")
	    }
	})
    return false;
}

/*
* This function display error messages.
* errorMessageStates should be an object which contains a key that's an id of error message field
* & value correspond to a boolean that display state.
* @return isDisplay if there is an error message.
*/
function displayErrorMessage(errorMessageStates) {

    Object.entries(errorMessageStates).forEach((entry) => {
        var errorMessageId = entry[0];
        var isDisplay = entry[1];
        document.getElementById(errorMessageId).style.display = isDisplay ? "block" : "none";
        removeErrorField($("#"+errorMessageId));
    });
    var isDisplay = Object.values(errorMessageStates)
                           .filter(function(errorMessageState){ return errorMessageState == true }).length > 0;
                           
    Object.entries(errorMessageStates).filter(err => err[1] == true).forEach(function(field){
    	addErrorField($("#"+field[0]));
    })
    return isDisplay;
}

/*
* Reinitialize all the parameters of the given map to false
* to hide all the error messages
*/
function reinitErrorMessage (errorMessageStates) {
    var returnedMessageStates = {};
    Object.entries(errorMessageStates).forEach((entry) => {
        returnedMessageStates[entry[0]] = false;
    });
    return returnedMessageStates;
}

/**
 * Checks if the given error case is valid
 * @param errorObject the error object where live the error
 * @param errorId the identifier of the error
 * @returns true if the given error case is valid
 */
function validateErrorCase(errorObject, errorId){
	return !errorObject[errorId]
}