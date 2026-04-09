// dateHelper.js
export class DateHelper {
    static format(date, format = 'YYYY-MM-DD HH:mm:ss') {
        if (!date) return '';

        const d = new Date(date);

        const pad = (n) => n.toString().padStart(2, '0');

        const replacements = {
            'YYYY': d.getFullYear(),
            'YY': d.getFullYear().toString().slice(-2),
            'MM': pad(d.getMonth() + 1),
            'M': d.getMonth() + 1,
            'DD': pad(d.getDate()),
            'D': d.getDate(),
            'HH': pad(d.getHours()),
            'H': d.getHours(),
            'hh': pad(d.getHours() % 12 || 12),
            'h': d.getHours() % 12 || 12,
            'mm': pad(d.getMinutes()),
            'm': d.getMinutes(),
            'ss': pad(d.getSeconds()),
            's': d.getSeconds(),
            'A': d.getHours() < 12 ? 'AM' : 'PM',
            'a': d.getHours() < 12 ? 'am' : 'pm'
        };

        return format.replace(
            /YYYY|YY|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|A|a/g,
            match => replacements[match]
        );
    }

    static addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    static addMonths(date, months) {
        const result = new Date(date);
        result.setMonth(result.getMonth() + months);
        return result;
    }

    static addYears(date, years) {
        const result = new Date(date);
        result.setFullYear(result.getFullYear() + years);
        return result;
    }

    static diffInDays(date1, date2) {
        const diff = Math.abs(new Date(date1) - new Date(date2));
        return Math.floor(diff / (1000 * 60 * 60 * 24));
    }

    static startOfDay(date) {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    static endOfDay(date) {
        const d = new Date(date);
        d.setHours(23, 59, 59, 999);
        return d;
    }

    static startOfMonth(date) {
        const d = new Date(date);
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    static endOfMonth(date) {
        const d = new Date(date);
        d.setMonth(d.getMonth() + 1);
        d.setDate(0);
        d.setHours(23, 59, 59, 999);
        return d;
    }

    static isToday(date) {
        const today = new Date();
        const d = new Date(date);
        return d.getDate() === today.getDate() &&
            d.getMonth() === today.getMonth() &&
            d.getFullYear() === today.getFullYear();
    }

    static isPast(date) {
        return new Date(date) < new Date();
    }

    static isFuture(date) {
        return new Date(date) > new Date();
    }

    static parse(dateString) {
        return new Date(dateString);
    }

    static now() {
        return new Date();
    }

    static today() {
        return this.startOfDay(new Date());
    }

    static yesterday() {
        return this.addDays(this.today(), -1);
    }

    static tomorrow() {
        return this.addDays(this.today(), 1);
    }
}