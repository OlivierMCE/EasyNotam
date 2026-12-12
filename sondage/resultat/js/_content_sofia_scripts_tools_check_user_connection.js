/**
 * This function send an AJAX request to verify if there is a connection cookie.
 * If there is not, a popup who redirect on the homepage. 
 * 
 */
function checkConnectionCookie () {

    postIsCookieAvailable().then(function(data) {
        if(data["status.message"]!="" ){
            if(data["status.code"]=="200" ){
                disconnectUser()
            }
            select = document.getElementById('id_modalDisconnectedUser');
            var errorContainer = document.createElement('span');
            errorContainer.value = 0;
            var errorMessage
            errorMessage = data["status.message"]
            if (errorMessage != "") {
                errorContainer.innerHTML = errorMessage;
            }
            select.appendChild(errorContainer);
            modalBtnDiv = document.getElementById('id_modal_disconnected_footerUser');
            if (!modalBtnDiv.innerHTML == "") {
                modalBtnDiv.innerHTML = "";
            }
            var btn = document.createElement('button');
            btn.setAttribute("type", "button");
            btn.setAttribute("class", "btn btn-secondary btn-sm");
            btn.setAttribute("data-dismiss", "modal");
            btn.setAttribute("onclick", "redirectHomePage()");
            window.dispatchEvent(stopTimerEvent);
            btn.innerHTML = titleFermer;
            modalBtnDiv.appendChild(btn);
            var allPage = document.getElementById("modalDisconnectedUser");
            allPage.setAttribute("onclick", "redirectHomePage()");
            $('#modalDisconnectedUser').modal('show');
        }
    });
}

/**
* Send en a post request to check if the sling.formauth cookie is available
* returns a Promise
*/
function postIsCookieAvailable() {
    return new Promise(function(resolve, reject) {
        $.ajax({
                type: 'POST',
                url: NODE_SOFIA + '/sofia',
                data: {':operation': "getIsCookieAvailable"},
                dataType: 'json',
                success: function(data) {
                    resolve(data);
                },
                error: function(err) {
                    reject(err);
                }
            });
    })
}

/**
* Send en a post request to logout the current user
*/
function disconnectUser() {
    return new Promise(function(resolve, reject) {
        $.ajax({
                type: 'POST',
                url: NODE_SOFIA + '/system/sling/logout',
                data: {},
                dataType: 'json',
                success: function(data) {
                    resolve(data);
                }
        });
    })
}

/**
 * the variable it'll be assigned on the setInterval
 */
var interval;
/**
 * Event for Start the timer
 */
var startTimerEvent = new Event('startTimer');
/**
 * Event for close the timer
 */
var stopTimerEvent = new Event('stopTimer');
/**
 * Listener of the event startTimerEvent 
 */
window.addEventListener('startTimer', function(){
    if(interval == null){
  	  interval = setInterval(checkConnectionCookie, 7200000);
    }
})
/**
 * Listener of the event stopTimerEvent 
 */
window.addEventListener('stopTimer', function(){
    if(interval != null){
        clearInterval(interval);
        interval = null;
    }
})
 /**
 * This function redirect to the homepage. 
 */
function redirectHomePage(nodeSofia) {
    var select = document.getElementById("modalDisconnectedUser");
    select.innerHTML = "";
    redirection = "/sofia/pages/homepage.html";
    var link = (nodeSofia == null)?"":nodeSofia;
    document.location.href=link+redirection;
}