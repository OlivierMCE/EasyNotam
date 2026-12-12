
var lang_manage_language = null;

(function() {

	lang_manage_language = new Object();
	lang_manage_language.NAME_OF_THIS_FILE = "lang_change_language.js";

  lang_manage_language.changeLanguage = function(language) {
      if (language.indexOf("fr")>-1){
          document.getElementById('id_langfr').checked = true;
          document.getElementById('id_langen').checked = false;
      }else{
          document.getElementById('id_langfr').checked = false;
          document.getElementById('id_langen').checked = true;
      }
      $.ajax({
          type: 'POST',
          url: NODE_SOFIA + "/sofia",
          data: {':operation' : 'postlanguage', '_charset_': "UTF-8",'lang':language},
          success: function(msg) {
            location.reload(true);
          }
       });
  }

})();
