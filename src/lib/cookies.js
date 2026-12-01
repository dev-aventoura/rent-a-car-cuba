import { writable } from 'svelte/store';


class _cookie {

    create(name, value, days) {
        if (days) {
            var date = new Date();
            date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
            var expires = "; expires=" + date.toGMTString();
        }
        else var expires = "";
        document.cookie = name + "=" + value + expires + "; path=/";

        // console.log("Set cookie: ", name, " to ", value)
    }

    read(name) {
        var nameEQ = name + "=";
        var ca = document.cookie.split(';');
        for (var i = 0; i < ca.length; i++) {
            var c = ca[i];
            while (c.charAt(0) == ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) == 0) {
                let val = c.substring(nameEQ.length, c.length);
                // console.log("Read cookie: ", name, " value ", val)
                return val;
            }
        }
        // console.log("Read cookie: ", name, " value NULL")
        return null;
    }

    erase(name) {
        // console.log("Erase cookie: ", name)
        this.create(name, "", -1);
    }

}

let cookie = writable(new _cookie);


export default cookie;