const i18n = require('i18n')

const __locale = () => {
    return i18n.locale
}   

const __t = (key, option = {}) => {
    return i18n.__(key,{ ...option });
};

module.exports = {__locale,__t}