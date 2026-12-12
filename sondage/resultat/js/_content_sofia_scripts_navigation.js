
var SFA = SFA || {};

$(document).ready(function(){



    //Init toggler class for alert expand details
    SFA.showMoreAlert.init();

    // Hide alert panel if not homepage
    SFA.showHideAlert.init();

    //Init toggler class for menu
    SFA.menuMobile.init();

    //Init toggler class for panel
    SFA.panelOverMap.init();

    //Init toggler class for search mobile
    SFA.searchMobile.init();

    //Init toggler class for point of interest overlay
    SFA.OpenOverlayIP.init();

    //Init toggler class for login and sign up block for mobile device
    SFA.toggleSignInUp.init();

    //Init a show hide function for password
    SFA.showHidePWD.init();

    //Display or not button show more alerts
    displaySeeMoreAlert();
});
// Manage Map Mobile Layout

SFA.utils ={
    fixBody:function(){
        $("body").addClass("fixed-mobile");
    },
    unfixBody:function(){
        $("body").removeClass("fixed-mobile");
    }
};

// Manage point of interest overlay

SFA.OpenOverlayIP = {
  target: $(),
  body: $(),
  openBtn: $(),
  linkBtn: $(),
  _isOpen: false,
  init:function(){
    this.openBtn = $("#mapid");
    this.closeBtn = $(".overlay-interest-point .close-link");
    this.target = $(".overlay-interest-point");
    this.body = $("body");

    this.closeBtn.on("click", function(e) {
        removeMarker();
      e.preventDefault();
      SFA.OpenOverlayIP.close();
    });
  },
  open:function(){

    this.target.addClass("show");
    this.target.addClass("active");
    this.body.addClass("overlay-ip-active");

    setTimeout(function(){

      SFA.OpenOverlayIP.target.addClass("active");
    }, 50);

  },
  close:function(){
    this.body.addClass("overlay-ip-close");
    this.target.addClass("close");
    removeMarker();
    uncheckRouteCheckbox();

    setTimeout(function(){
      SFA.OpenOverlayIP.target.removeClass("show");
      SFA.OpenOverlayIP.target.removeClass("active");
      SFA.OpenOverlayIP.target.removeClass("close");
      SFA.OpenOverlayIP.body.removeClass("overlay-ip-active");
      SFA.OpenOverlayIP.body.removeClass("overlay-ip-close");
    }, 400);

  }
};

SFA.toggleSignInUp = {
      linkBtn: $(),
      init:function(){
        this.linkBtn = $(".tabs-connect a");

        if($(".tabs-connect").css("display") == "block"){
          this.linkBtn.on('click', function(e) {
              e.preventDefault();
              SFA.toggleSignInUp.toggle(this);
          });

          SFA.toggleSignInUp.movePointer();
        }

      },
      movePointer:function(){
          var elt = $(".tabs-connect li.active");
          var distX = elt[0].clientWidth / 2 + elt[0].offsetLeft;
          $(".pointer")
              .addClass("show")
              .css("left",distX);
      },
      toggle:function(obj){
        if(!$(obj).parent().hasClass("active")){

          $(".tabs-connect li").toggleClass("active");

          if( $(".tabs-connect li.active").hasClass("btn-signup") ){
            $(".login-signup-wrapper").addClass("signup-active");
          } else{
            $(".login-signup-wrapper").removeClass("signup-active");
          }
          SFA.toggleSignInUp.movePointer();
        }
      }
  };

SFA.showHidePWD = {
  init:function(){
     $(".see-pwd input").change(function() {
      if($(".pwd-show-me").attr("type") == "text"){
        $(".pwd-show-me").attr("type","password");
      } else {
        $(".pwd-show-me").attr("type","text");
      }
    });
  }
};

SFA.searchMobile = {
    linkBtn: $(),
    _isOpen: false,
    init:function(){
      this.linkBtn = $(".input-group.map-research");

      if(this.linkBtn.find("label").css("display") == "none"){
        this.linkBtn.on("click", function(e) {
          e.preventDefault();
          SFA.searchMobile.open();
        });

        $("body").on('click', function(e) {
          if(SFA.searchMobile._isOpen == true)
            SFA.searchMobile.close();
        });

        this.linkBtn.on('click', function(e) {
            e.stopPropagation();
        });
      }
    },
    open:function(){
        SFA.searchMobile._isOpen = true ;
        this.linkBtn.addClass('active');
    },
    close:function(){
        SFA.searchMobile._isOpen = false ;
        this.linkBtn.removeClass('active');
    }
}
// Manage main panel Mobile over the map

SFA.panelOverMap = {
  linkBtn: $(),
  target: $(),
  init:function(){
    this.linkBtn = $(".nav-mobile-map .btn-toggle");
    this.target  = $("body");

    this.linkBtn.on("click", function(e) {
        e.preventDefault();
        SFA.panelOverMap.toggleText();
        if(SFA.panelOverMap.target.hasClass("open-panel")){
          SFA.panelOverMap.hidePanel();
        } else {
          SFA.panelOverMap.showPanel();
        }
    });
  },
  toggleText:function(){
    SFA.panelOverMap.linkBtn.toggleClass("active");
    //var textVar = SFA.panelOverMap.linkBtn.find(".text-btn").data("text");
    //SFA.panelOverMap.linkBtn.find(".text-btn").data('text', SFA.panelOverMap.linkBtn.find(".text-btn").text()).text(textVar);
  },
  showPanel:function(){
      SFA.utils.fixBody();
      SFA.panelOverMap.target.addClass("open-panel");
  },
  hidePanel:function(){
      SFA.utils.unfixBody();
      SFA.panelOverMap.target.removeClass("open-panel");
  }
};

// Manage Map Mobile Layout

SFA.menuMobile = {
    _dropdownIsOpen: false,
    linkBtnNav: $(),
    targetNav: $(),
    linkBtnDropdown: $(),
    targetDropdown: $(),

    init:function(){
        this.linkBtnNav = $(".navbar .navbar-toggler ");
        this.linkCloseNav = $(".navbar-collapse-close, .navbar-collapse-overlay");
        this.targetNav  = $(".navbar-collapse");

        //this.linkBtnDropdown = $(".dropdown-toggle");
        this.linkCloseDropdown = $(".dropdown-menu-close, .dropdown-overlay");
        this.targetDropdown  = $(".dropdown-menu");

        this.targetNav[0].addEventListener('swl', function(){
          SFA.menuMobile.closeNav();
        }, false);

        //this.targetDropdown[0].addEventListener('swr', function(){
        //  SFA.menuMobile.closeDropdown();
        //}, false);

        this.linkBtnNav.on("click", function(e) {
            e.preventDefault();
            if(SFA.menuMobile.targetNav.hasClass("show")){
              SFA.menuMobile.closeNav();
            } else {
              SFA.menuMobile.openNav();
            }
        });

        $("body").on('click', function(e) {
          if(SFA.menuMobile._dropdownIsOpen == true)
            SFA.menuMobile.closeDropdown();
        });
        this.targetDropdown.on('click', function(e) {
            e.stopPropagation();
        });

        /*this.linkBtnDropdown.on("click", function(e) {
            e.stopPropagation();
            e.preventDefault();
            if(SFA.menuMobile.targetDropdown.hasClass("show")){
              SFA.menuMobile.closeDropdown();
            } else {
              SFA.menuMobile.openDropdown();
            }
        });*/

        this.linkCloseNav.on("click", function(e) {
             e.preventDefault();
             SFA.menuMobile.closeNav();
        });

        this.linkCloseDropdown.on("click", function(e) {
             e.preventDefault();
             SFA.menuMobile.closeDropdown();
        });
    },
    openNav:function(){
        SFA.utils.fixBody();
        SFA.menuMobile.targetNav.addClass("show");
    },
    closeNav:function(){
        SFA.utils.unfixBody();
        SFA.menuMobile.targetNav.removeClass("show");
    },
    openDropdown:function(){
        SFA.menuMobile._dropdownIsOpen = true;
        SFA.menuMobile.linkBtnDropdown.parents(".nav-item").addClass("active");
        SFA.utils.fixBody();
        SFA.menuMobile.targetDropdown.addClass("show");
    },
    closeDropdown:function(){
        SFA.menuMobile._dropdownIsOpen = false;
        SFA.menuMobile.linkBtnDropdown.parents(".nav-item").removeClass("active");
        SFA.utils.unfixBody();
        SFA.menuMobile.targetDropdown.removeClass("show");
    }
};

SFA.showMoreAlert = {
  linkBtn: $(),
  target: $(),
  targetOpacity: $(),
  init:function(){
    this.linkBtn = $(".see-more-alert");
    this.target  = $(".more-alert");
    this.targetOpacity  = $(".more-alert-opacity");
    if(this.linkBtn.length > 0){
      this.linkBtn.on("click", function(e) {
        e.preventDefault();
        SFA.showMoreAlert.toggleAlert();
        alertOpened = true;
      });
    }
    if(this.target.length > 0){
      this.target.on("click", function(e) {
        e.preventDefault();
        SFA.showMoreAlert.toggleAlert();
        alertOpened = true;
      });
    }
  },
  toggleAlert:function(){
  SFA.showMoreAlert.target.toggleClass("active");
  SFA.showMoreAlert.targetOpacity.toggleClass("active");
  SFA.showMoreAlert.linkBtn.toggleClass("active");

    //var textVar = SFA.showMoreAlert.linkBtn.find("span").data("text");
    //SFA.showMoreAlert.linkBtn.find("span").data("text",SFA.showMoreAlert.linkBtn.find("span").text()) ;
    //SFA.showMoreAlert.linkBtn.find("span").text(textVar);
  },
  activeAlert:function(){
    SFA.showMoreAlert.target.addClass("active");
    SFA.showMoreAlert.targetOpacity.addClass("active");
    SFA.showMoreAlert.linkBtn.addClass("active");
  }
};


// Hide alert panel if not homepage, and apply state machine
var alertOpened = false;
SFA.showHideAlert = {
    init:function(){
        var path = window.location.pathname;
        var page = path.split("/").pop();
        if (page === "homepage.html"){

                $('#id_toggle_open_alert').on("click", function(e) {
                alertOpened = true;
                if (alertOpened){
                  SFA.showMoreAlert.activeAlert();
                  }
                });
            var divAlert = document.getElementById("dropdownAlert");
            if(divAlert !== null){
                divAlert.classList.add("show");
                $('#id_toggle_open_alert').removeClass("collapsed");
            }
        }else{
            $('#id_toggle_open_alert').addClass("collapsed");
            $('#id_toggle_open_alert').on("click", function(e) {
              SFA.showMoreAlert.activeAlert();
              setTimeout(function() {
                displaySeeMoreAlert();
              }, 300);

            });
        }
    }
};

window.onresize = function(event) {
    displaySeeMoreAlert();
};

function displaySeeMoreAlert() {
    if (document.getElementById('id-all-alerts') != null) {
        var clientHeight = document.getElementById('id-all-alerts').clientHeight;
        if (clientHeight > 48) {
            $('#id-button-see-all-alerts').removeClass("d-none");
        } else {
            $('#id-button-see-all-alerts').addClass("d-none");
        }

        if (clientHeight > 420) {
            $('#id-more-alert-opacity').removeClass("d-none");
            $('#id-more-alert-opacity-margin-bottom').removeClass("d-none");
        } else {
            $('#id-more-alert-opacity').addClass("d-none");
            $('#id-more-alert-opacity-margin-bottom').addClass("d-none");
        }
    }
}