/**
 * Generates a new uuid
 * @returns uuid, a unique identifier
 */
function generateUUID() {
	var dt = new Date().getTime();
    var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = (dt + Math.random()*16)%16 | 0;
        dt = Math.floor(dt/16);
        return (c=='x' ? r :(r&0x3|0x8)).toString(16);
    });
	return uuid;
}

/**
 * Defines custom events
 */
var updateUUIDEvent = new Event('updateUUID');

/**
 * Adds an updateUUID event listener 
 */
window.addEventListener('updateUUID', function(){
	updateUUID(false);
})


/**
 * Updates uuid value in HTTP session
 * @param async, the asynchronous ajax request  statement
 */
function updateUUID(async) {
	var async = async || true;
	var data = {
        	":operation": "postRemoveInSessionByUUID",
        	"uuid": uuid,
        }
	var url = NODE_SOFIA + "/sofia";
	$.ajax({
        type: "POST",
        url: url,
        data: data,
        dataType: "json",
        success: function(resp) {
        	if(resp != "") {
        		uuid = generateUUID();
        	}
        },
        async: async
    });
}

/**
 * Defines closed tab or browser event for Firefox, Edge 
 */
$(window).on('unload', function(e) { updateUUID() });

/**
 * Defines closed tab or browser event for Chrome
 */
window.addEventListener("unload", function(e) {
	updateUUID(false);
})

/**
 * Defines updateUUID event listener on click on logo
 */
document.querySelector('.navbar-brand').addEventListener("click", function(e){
		window.dispatchEvent(updateUUIDEvent, {"from": window.location.pathname});
	})

/**
 * Defines updateUUID event listener on click on link in navigation
 */
document.querySelectorAll('.navbar-nav > .nav-item > .nav-link').forEach(function(element){
	element.addEventListener("click", function(e){
		window.dispatchEvent(updateUUIDEvent, {"from": window.location.pathname});
	})
})

/**
 * Initializes uuid value
 */
var uuid = generateUUID();
