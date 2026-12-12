function initUrlVacAerodrome(){
    $.ajax({
            type: 'POST',
            url: NODE_SOFIA + '/sofia',
            data: {
                ':operation': "postgetlastlinkvacaerodrome",
            },
            dataType: 'json',
            success: function(data) {
                document.getElementById("id_atlas_vac_france_vac_aerodrome").href =  data["status.message"] ;
            },
            error: function(){},
            async:true
    });
    $.ajax({
                type: 'POST',
                url: NODE_SOFIA + '/sofia',
                data: {
                    ':operation': "postgetlastlinkvacheliport",
                },
                dataType: 'json',
                success: function(data) {
                    document.getElementById("id_atlas_vac_france_vac_heliport").href =  data["status.message"] ;
                },
                error: function(){},
                async:true
        });
}

