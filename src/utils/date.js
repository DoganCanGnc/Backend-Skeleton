const moment = require('moment-timezone')
//bir sürü kere kodu çalıştırmak için diğerr koda baktım ama sorun async koymammış
exports.NewDate = (date = null) => {
    const newDate = date ? moment(date) : moment()
    return new Date(Date.UTC(newDate.year(), newDate.month(), newDate.date(), newDate.hour(), newDate.minute(), newDate.second(), newDate.millisecond()));
}
