
var WB = WB || {};

$(document).ready(function(){

    WB.navigator.init();

});

WB.navigator = {
    name: "",
    version: 0,
    init:function(){
        var ua = navigator.userAgent;

        var x = ua.indexOf("Edge");
        var y = 4;
        if (x == -1){
          x = ua.indexOf("Firefox");
          y = 7;
          if(x == -1){
              x = ua.indexOf("Chrome");
              y = 6;
              if(x == -1){
                x = ua.indexOf("Opera");
                y = 5;
                if(x == -1){
                  x = ua.indexOf("Safari");
                  if( x != -1){
                    this.name = "Safari";
                    x = ua.indexOf("Version");
                    y = 7;
                  }
                }else{this.name = "Opera";}
              }else{this.name = "Chrome";}
          }else{this.name = "Firefox";}
        }else{this.name = "Edge";}

        if(x != -1)
        {
          y ++;
          ua = ua.substring(x + y);
           this.version = parseInt(ua.split(".", 1)[0]);
        }

    },
    scrollToError:function(element) {
     setTimeout(function() {
         if ((WB.navigator.name == "Chrome") || (WB.navigator.name == "Firefox" && WB.navigator.version > 60)) {
             WB.navigator.scrollIntoViewNew(element);
         } else if (WB.navigator.name == "Edge") {
             WB.navigator.scrollIntoViewEdge(element);
         } else {
            WB.navigator.scrollIntoViewOld(element);
         }
     }, 400);
    },
    scrollIntoViewNew:function(element) {
        element.scrollIntoView({
            behavior: "smooth",
            block: "center",
            inline: "nearest"
        });
    },
    scrollIntoViewOld:function(element) {
        element.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "nearest"
        });
        setTimeout(function() {
            window.scrollBy({
                top: -300,
                left: 0,
                behavior: 'smooth'
            });
        }, 400);
    },
    scrollIntoViewEdge:function(element) {
        element.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "nearest"
        });
        setTimeout(function() {
            window.scrollBy(0, -300);
        }, 400);
    }
};
