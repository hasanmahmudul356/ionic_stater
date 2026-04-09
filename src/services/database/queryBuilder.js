// queryBuilder.js
import databaseService from './index.js';

class QueryBuilder {
    constructor() {
        this.tableName = '';
        this.columns = ['*'];
        this.wheres = [];
        this.orders = [];
        this.limitValue = null;
        this.offsetValue = null;
        this.joins = [];
        this.groupByColumns = [];
        this.havings = [];
        this.distinctFlag = false;
        this.isWeb = databaseService.getPlatform() === 'web';
        this.initializationPromise = null;
    }

    // ========== AUTO-INITIALIZATION HELPER ==========

    resetState() {
        this.tableName = '';
        this.columns = ['*'];
        this.wheres = [];
        this.orders = [];
        this.limitValue = null;
        this.offsetValue = null;
        this.joins = [];
        this.groupByColumns = [];
        this.havings = [];
        this.distinctFlag = false;
    }

    async ensureInitialized() {
        if (!this.initializationPromise) {
            this.initializationPromise = this.initializeDatabase();
        }
        return await this.initializationPromise;
    }

    async initializeDatabase() {
        try {
            await databaseService.init();
            console.log('✅ Database auto-initialized from QueryBuilder');
            return true;
        } catch (error) {
            console.error('❌ Database initialization failed:', error);
            this.initializationPromise = null;
            throw new Error('Database initialization failed: ' + error.message);
        }
    }

    // ========== BUILDER METHODS ==========

    table(name) {
        this.resetState();
        this.tableName = name;
        return this;
    }

    select(columns = ['*']) {
        this.columns = Array.isArray(columns) ? columns : [columns];
        return this;
    }

    distinct() {
        this.distinctFlag = true;
        return this;
    }

    where(column, operator, value = null) {
        if (arguments.length === 2) {
            value = operator;
            operator = '=';
        }
        this.wheres.push({
            type: 'basic',
            column,
            operator: operator || '=',
            value
        });
        return this;
    }

    whereColumn(column1, operator, column2) {
        this.wheres.push({
            type: 'column',
            column1,
            operator,
            column2
        });
        return this;
    }

    orWhere(column, operator, value) {
        this.wheres.push({
            type: 'or',
            column,
            operator,
            value
        });
        return this;
    }

    whereIn(column, values) {
        this.wheres.push({
            type: 'in',
            column,
            values
        });
        return this;
    }

    whereNotIn(column, values) {
        this.wheres.push({
            type: 'notIn',
            column,
            values
        });
        return this;
    }

    whereBetween(column, min, max) {
        this.wheres.push({
            type: 'between',
            column,
            min,
            max
        });
        return this;
    }

    whereNotBetween(column, min, max) {
        this.wheres.push({
            type: 'notBetween',
            column,
            min,
            max
        });
        return this;
    }

    whereNull(column) {
        this.wheres.push({
            type: 'null',
            column
        });
        return this;
    }

    whereNotNull(column) {
        this.wheres.push({
            type: 'notNull',
            column
        });
        return this;
    }

    whereRaw(sql, bindings = []) {
        this.wheres.push({
            type: 'raw',
            sql,
            bindings
        });
        return this;
    }

    whereDate(column, operator, value) {
        this.wheres.push({
            type: 'date',
            column,
            operator,
            value
        });
        return this;
    }

    whereMonth(column, operator, value) {
        this.wheres.push({
            type: 'month',
            column,
            operator,
            value
        });
        return this;
    }

    whereYear(column, operator, value) {
        this.wheres.push({
            type: 'year',
            column,
            operator,
            value
        });
        return this;
    }

    whereDay(column, operator, value) {
        this.wheres.push({
            type: 'day',
            column,
            operator,
            value
        });
        return this;
    }

    whereTime(column, operator, value) {
        this.wheres.push({
            type: 'time',
            column,
            operator,
            value
        });
        return this;
    }

    join(table, first, operator, second, type = 'inner') {
        this.joins.push({
            table,
            first,
            operator,
            second,
            type
        });
        return this;
    }

    leftJoin(table, first, operator, second) {
        return this.join(table, first, operator, second, 'left');
    }

    rightJoin(table, first, operator, second) {
        return this.join(table, first, operator, second, 'right');
    }

    crossJoin(table) {
        return this.join(table, null, null, null, 'cross');
    }

    orderBy(column, direction = 'asc') {
        this.orders.push({
            column,
            direction: direction.toLowerCase()
        });
        return this;
    }

    orderByDesc(column) {
        return this.orderBy(column, 'desc');
    }

    latest(column = 'created_at') {
        return this.orderBy(column, 'desc');
    }

    oldest(column = 'created_at') {
        return this.orderBy(column, 'asc');
    }

    inRandomOrder() {
        this.orders.push({
            column: 'RANDOM()',
            direction: 'asc'
        });
        return this;
    }

    groupBy(...columns) {
        this.groupByColumns = columns;
        return this;
    }

    having(column, operator, value) {
        this.havings.push({
            column,
            operator,
            value
        });
        return this;
    }

    limit(value) {
        this.limitValue = value;
        return this;
    }

    offset(value) {
        this.offsetValue = value;
        return this;
    }

    take(value) {
        return this.limit(value);
    }

    skip(value) {
        return this.offset(value);
    }

    // ========== EXECUTION METHODS ==========

    async get() {
        await this.ensureInitialized();

        let results;
        if (this.isWeb) {
            results = await this.executeWeb();
        } else {
            results = await this.executeNative();
        }

        this.resetState(); // ✅ FIXED: State reset added
        return results;
    }

    async first() {
        await this.ensureInitialized();
        this.limit(1);
        const results = await this.get(); // ✅ FIXED: Using get() which resets state
        return results[0] || null;
    }

    async find(id) {
        await this.ensureInitialized();
        return this.where('uid', '=', id).first(); // ✅ FIXED: Changed 'id' to 'uid'
    }

    async pluck(column) {
        await this.ensureInitialized();
        this.select([column]);
        const results = await this.get(); // ✅ FIXED: Using get() which resets state
        return results.map(row => row[column]);
    }

    async toArray(column) {
        const results = await this.get(); // ✅ FIXED: Using get() which resets state
        if (column) {
            return results.map(r => r[column]);
        }
        return results;
    }

    async value(column) {
        await this.ensureInitialized();
        const result = await this.first(); // ✅ FIXED: Using first() which resets state
        return result ? result[column] : null;
    }

    async count(column = '*') {
        await this.ensureInitialized();

        let count;
        if (this.isWeb) {
            const results = await this.executeWeb();
            count = results.length;
        } else {
            count = await this.countNative(column);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return count;
    }

    async sum(column) {
        await this.ensureInitialized();

        let sum;
        if (this.isWeb) {
            const results = await this.executeWeb();
            sum = results.reduce((s, row) => s + (parseFloat(row[column]) || 0), 0);
        } else {
            sum = await this.aggregateNative('SUM', column);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return sum;
    }

    async avg(column) {
        await this.ensureInitialized();

        let avg;
        if (this.isWeb) {
            const results = await this.executeWeb();
            if (results.length === 0) {
                avg = 0;
            } else {
                const sum = results.reduce((total, row) => total + (parseFloat(row[column]) || 0), 0);
                avg = sum / results.length;
            }
        } else {
            avg = await this.aggregateNative('AVG', column);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return avg;
    }

    async min(column) {
        await this.ensureInitialized();

        let min;
        if (this.isWeb) {
            const results = await this.executeWeb();
            if (results.length === 0) {
                min = null;
            } else {
                min = Math.min(...results.map(row => parseFloat(row[column]) || 0));
            }
        } else {
            min = await this.aggregateNative('MIN', column);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return min;
    }

    async max(column) {
        await this.ensureInitialized();

        let max;
        if (this.isWeb) {
            const results = await this.executeWeb();
            if (results.length === 0) {
                max = null;
            } else {
                max = Math.max(...results.map(row => parseFloat(row[column]) || 0));
            }
        } else {
            max = await this.aggregateNative('MAX', column);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return max;
    }

    async exists() {
        await this.ensureInitialized();
        this.limit(1);
        const results = await this.get(); // ✅ FIXED: Using get() which resets state
        return results.length > 0;
    }

    async doesntExist() {
        return !(await this.exists());
    }

    async insert(data) {
        await this.ensureInitialized();

        let result;
        if (this.isWeb) {
            result = await this.insertWeb(data);
        } else {
            result = await this.insertNative(data);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return result;
    }

    async insertGetId(data) {
        await this.ensureInitialized();
        const result = await this.insert(data); // ✅ insert() now resets state
        return result.id || result.lastId;
    }

    async insertMany(records) {
        await this.ensureInitialized();

        let result;
        if (this.isWeb) {
            result = await this.insertManyWeb(records);
        } else {
            result = await this.insertManyNative(records);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return result;
    }

    async update(data) {
        await this.ensureInitialized();

        let result;
        if (this.isWeb) {
            result = await this.updateWeb(data);
        } else {
            result = await this.updateNative(data);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return result;
    }

    async increment(column, amount = 1) {
        await this.ensureInitialized();

        let result;
        if (this.isWeb) {
            result = await this.incrementWeb(column, amount);
        } else {
            result = await this.incrementNative(column, amount);
        }

        this.resetState(); // ✅ FIXED: State reset added
        return result;
    }

    async decrement(column, amount = 1) {
        const result = await this.increment(column, -amount); // ✅ increment() resets state
        return result;
    }

    async delete() {
        await this.ensureInitialized();

        let result;
        if (this.isWeb) {
            result = await this.deleteWeb();
        } else {
            result = await this.deleteNative();
        }

        this.resetState(); // ✅ FIXED: State reset added
        return result;
    }

    // ========== NATIVE (SQLITE) IMPLEMENTATION ==========

    async executeNative() {
        const db = databaseService.getDB();

        let sql = this.buildSelectSQL();
        const bindings = this.buildSQLBindings();

        const result = await db.query(sql, bindings);
        return result.values || [];
    }

    buildSelectSQL() {
        const distinct = this.distinctFlag ? 'DISTINCT ' : '';
        let sql = `SELECT ${distinct}${this.columns.join(', ')} FROM ${this.tableName}`;

        // Add joins
        if (this.joins.length > 0) {
            this.joins.forEach(join => {
                if (join.type === 'cross') {
                    sql += ` CROSS JOIN ${join.table}`;
                } else {
                    sql += ` ${join.type.toUpperCase()} JOIN ${join.table}`;
                    if (join.first && join.operator && join.second) {
                        sql += ` ON ${join.first} ${join.operator} ${join.second}`;
                    }
                }
            });
        }

        // Add WHERE clause
        const where = this.buildSQLWhere();
        sql += where.sql;

        // Add GROUP BY
        if (this.groupByColumns.length > 0) {
            sql += ' GROUP BY ' + this.groupByColumns.join(', ');
        }

        // Add HAVING clause
        if (this.havings.length > 0) {
            const havingSql = this.havings.map(h =>
                `${h.column} ${h.operator} ?`
            ).join(' AND ');
            sql += ' HAVING ' + havingSql;
        }

        // Add ORDER BY
        if (this.orders.length > 0) {
            const orderClause = this.orders.map(o => {
                if (o.column === 'RANDOM()') {
                    return 'RANDOM()';
                }
                return `${o.column} ${o.direction.toUpperCase()}`;
            }).join(', ');
            sql += ' ORDER BY ' + orderClause;
        }

        // Add LIMIT and OFFSET
        if (this.limitValue !== null) {
            sql += ' LIMIT ' + this.limitValue;
        }
        if (this.offsetValue !== null) {
            sql += ' OFFSET ' + this.offsetValue;
        }

        return sql;
    }

    buildSQLWhere() {
        if (this.wheres.length === 0) {
            return { sql: '', bindings: [] };
        }

        const sqlParts = [];
        const bindings = [];

        this.wheres.forEach(w => {
            if (w.type === 'basic') {
                sqlParts.push(`${w.column} ${w.operator} ?`);
                bindings.push(w.value);
            } else if (w.type === 'or') {
                sqlParts.push(`OR ${w.column} ${w.operator} ?`);
                bindings.push(w.value);
            } else if (w.type === 'column') {
                sqlParts.push(`${w.column1} ${w.operator} ${w.column2}`);
            } else if (w.type === 'in') {
                if (w.values.length === 0) {
                    sqlParts.push('1 = 0');
                } else {
                    const placeholders = w.values.map(() => '?').join(',');
                    sqlParts.push(`${w.column} IN (${placeholders})`);
                    bindings.push(...w.values);
                }
            } else if (w.type === 'notIn') {
                if (w.values.length === 0) {
                    sqlParts.push('1 = 1');
                } else {
                    const placeholders = w.values.map(() => '?').join(',');
                    sqlParts.push(`${w.column} NOT IN (${placeholders})`);
                    bindings.push(...w.values);
                }
            } else if (w.type === 'between') {
                sqlParts.push(`${w.column} BETWEEN ? AND ?`);
                bindings.push(w.min, w.max);
            } else if (w.type === 'notBetween') {
                sqlParts.push(`${w.column} NOT BETWEEN ? AND ?`);
                bindings.push(w.min, w.max);
            } else if (w.type === 'null') {
                sqlParts.push(`${w.column} IS NULL`);
            } else if (w.type === 'notNull') {
                sqlParts.push(`${w.column} IS NOT NULL`);
            } else if (w.type === 'raw') {
                sqlParts.push(`(${w.sql})`);
                bindings.push(...w.bindings);
            } else if (w.type === 'date') {
                sqlParts.push(`DATE(${w.column}) ${w.operator} ?`);
                bindings.push(w.value);
            } else if (w.type === 'month') {
                sqlParts.push(`strftime('%m', ${w.column}) ${w.operator} ?`);
                bindings.push(w.value.toString().padStart(2, '0'));
            } else if (w.type === 'year') {
                sqlParts.push(`strftime('%Y', ${w.column}) ${w.operator} ?`);
                bindings.push(w.value);
            } else if (w.type === 'day') {
                sqlParts.push(`strftime('%d', ${w.column}) ${w.operator} ?`);
                bindings.push(w.value.toString().padStart(2, '0'));
            } else if (w.type === 'time') {
                sqlParts.push(`strftime('%H:%M', ${w.column}) ${w.operator} ?`);
                bindings.push(w.value);
            }
        });

        let sql = '';
        if (sqlParts.length > 0) {
            const firstOrIndex = sqlParts.findIndex(part => part.startsWith('OR'));
            if (firstOrIndex > 0) {
                const beforeOr = sqlParts.slice(0, firstOrIndex);
                const afterOr = sqlParts.slice(firstOrIndex);
                sql = ' WHERE (' + beforeOr.join(' AND ') + ')';
                afterOr.forEach(part => {
                    if (part.startsWith('OR')) {
                        sql += ' OR ' + part.substring(3);
                    }
                });
            } else {
                sql = ' WHERE ' + sqlParts.join(' AND ');
            }
        }

        return { sql, bindings };
    }

    buildSQLBindings() {
        const whereBindings = this.buildSQLWhere().bindings;
        const havingBindings = this.havings.map(h => h.value);
        return [...whereBindings, ...havingBindings];
    }

    async insertNative(data) {
        const db = databaseService.getDB();

        const keys = Object.keys(data);
        const placeholders = keys.map(() => '?').join(',');
        const sql = `INSERT INTO ${this.tableName} (${keys.join(',')}) VALUES (${placeholders})`;

        const result = await db.run(sql, Object.values(data));
        return {
            id: result.lastId,
            lastId: result.lastId,
            success: true,
            changes: result.changes?.changes || 0
        };
    }

    async insertManyNative(records) {
        const db = databaseService.getDB();

        if (records.length === 0) {
            return { success: true, changes: 0 };
        }

        const keys = Object.keys(records[0]);
        const placeholders = `(${keys.map(() => '?').join(',')})`;
        const valuesPlaceholders = records.map(() => placeholders).join(',');

        const values = [];
        records.forEach(record => {
            keys.forEach(key => {
                values.push(record[key]);
            });
        });

        const sql = `INSERT INTO ${this.tableName} (${keys.join(',')}) VALUES ${valuesPlaceholders}`;
        const result = await db.run(sql, values);

        return {
            success: true,
            changes: result.changes?.changes || 0,
            lastId: result.lastId
        };
    }

    async updateNative(data) {
        const db = databaseService.getDB();
        const where = this.buildSQLWhere();

        const setClause = Object.keys(data)
            .map(key => `${key} = ?`)
            .join(', ');

        const sql = `UPDATE ${this.tableName} SET ${setClause}${where.sql}`;
        const bindings = [...Object.values(data), ...where.bindings];

        const result = await db.run(sql, bindings);
        return {
            success: true,
            changes: result.changes?.changes || 0
        };
    }

    async incrementNative(column, amount = 1) {
        const db = databaseService.getDB();
        const where = this.buildSQLWhere();

        const sql = `UPDATE ${this.tableName} SET ${column} = ${column} + ?${where.sql}`;
        const bindings = [amount, ...where.bindings];

        const result = await db.run(sql, bindings);
        return {
            success: true,
            changes: result.changes?.changes || 0
        };
    }

    async deleteNative() {
        const db = databaseService.getDB();
        const where = this.buildSQLWhere();

        const sql = `DELETE FROM ${this.tableName}${where.sql}`;
        const result = await db.run(sql, where.bindings);

        return {
            success: true,
            changes: result.changes?.changes || 0
        };
    }

    async countNative(column = '*') {
        const db = databaseService.getDB();
        const where = this.buildSQLWhere();

        let sql = `SELECT COUNT(${column}) as count FROM ${this.tableName}`;
        sql += where.sql;

        if (this.groupByColumns.length > 0) {
            sql += ' GROUP BY ' + this.groupByColumns.join(', ');
        }

        const result = await db.query(sql, where.bindings);

        if (this.groupByColumns.length > 0) {
            return result.values?.length || 0;
        }

        return result.values?.[0]?.count || 0;
    }

    async aggregateNative(aggregate, column) {
        const db = databaseService.getDB();
        const where = this.buildSQLWhere();

        const sql = `SELECT ${aggregate}(${column}) as result FROM ${this.tableName}${where.sql}`;
        const result = await db.query(sql, where.bindings);

        return result.values?.[0]?.result || 0;
    }

    // ========== WEB (LOCALFORAGE) IMPLEMENTATION ==========

    async executeWeb() {
        let allData = await databaseService.webGetAll(this.tableName) || [];

        if (this.joins.length > 0) {
            allData = await this.applyWebJoins(allData);
        }

        let filtered = this.applyWebWhere(allData);

        if (this.columns[0] !== '*') {
            filtered = filtered.map(item => {
                const selected = {};
                this.columns.forEach(col => {
                    if (item[col] !== undefined) {
                        selected[col] = item[col];
                    }
                });
                return selected;
            });
        }

        if (this.distinctFlag && filtered.length > 0) {
            const seen = new Set();
            filtered = filtered.filter(item => {
                const key = JSON.stringify(item);
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        }

        if (this.groupByColumns.length > 0) {
            filtered = this.applyWebGroupBy(filtered);
        }

        if (this.havings.length > 0) {
            filtered = this.applyWebHaving(filtered);
        }

        if (this.orders.length > 0) {
            filtered.sort((a, b) => {
                for (const order of this.orders) {
                    if (order.column === 'RANDOM()') {
                        return Math.random() - 0.5;
                    }

                    const aVal = a[order.column];
                    const bVal = b[order.column];
                    const direction = order.direction === 'asc' ? 1 : -1;

                    if (aVal < bVal) return -1 * direction;
                    if (aVal > bVal) return 1 * direction;
                }
                return 0;
            });
        }

        if (this.offsetValue !== null) {
            filtered = filtered.slice(this.offsetValue);
        }
        if (this.limitValue !== null) {
            filtered = filtered.slice(0, this.limitValue);
        }

        return filtered;
    }

    async applyWebJoins(data) {
        for (const join of this.joins) {
            if (join.type === 'cross') {
                const joinData = await databaseService.webGetAll(join.table) || [];
                const result = [];
                data.forEach(d => {
                    joinData.forEach(j => {
                        result.push({ ...d, ...j });
                    });
                });
                data = result;
            } else {
                const joinData = await databaseService.webGetAll(join.table) || [];
                data = data.map(d => {
                    const match = joinData.find(j => {
                        if (join.first && join.operator && join.second) {
                            const dValue = d[join.first];
                            const jValue = j[join.second];
                            switch (join.operator) {
                                case '=': return dValue == jValue;
                                case '!=': return dValue != jValue;
                                default: return true;
                            }
                        }
                        return true;
                    });
                    return { ...d, ...match };
                });
            }
        }
        return data;
    }

    applyWebWhere(data) {
        if (!this.wheres.length) return data;

        return data.filter(item => {
            let conditionResult = true;
            let lastConditionWasOr = false;

            for (let i = 0; i < this.wheres.length; i++) {
                const w = this.wheres[i];
                const matches = this.evaluateWebCondition(item, w);

                if (w.type === 'or') {
                    if (lastConditionWasOr) {
                        conditionResult = conditionResult || matches;
                    } else {
                        conditionResult = matches;
                    }
                    lastConditionWasOr = true;
                } else {
                    if (lastConditionWasOr) {
                        conditionResult = conditionResult && matches;
                    } else {
                        conditionResult = matches;
                    }
                    lastConditionWasOr = false;
                }
            }

            return conditionResult;
        });
    }

    evaluateWebCondition(item, condition) {
        const itemValue = item[condition.column];

        switch (condition.type) {
            case 'basic':
            case 'or':
                return this.compareValues(itemValue, condition.operator, condition.value);

            case 'column':
                const column2Value = item[condition.column2];
                return this.compareValues(itemValue, condition.operator, column2Value);

            case 'in':
                return condition.values.includes(itemValue);

            case 'notIn':
                return !condition.values.includes(itemValue);

            case 'between':
                return itemValue >= condition.min && itemValue <= condition.max;

            case 'notBetween':
                return itemValue < condition.min || itemValue > condition.max;

            case 'null':
                return itemValue === null || itemValue === undefined;

            case 'notNull':
                return itemValue !== null && itemValue !== undefined;

            case 'raw':
                try {
                    const evalStr = condition.sql.replace(/\?/g, '${}');
                    const func = new Function('item', 'value', `return ${evalStr}`);
                    return func(item, condition.bindings[0]);
                } catch (e) {
                    console.error('Error evaluating raw condition:', e);
                    return true;
                }

            case 'date':
                const itemDate = new Date(itemValue);
                const compareDate = new Date(condition.value);
                return this.compareDates(itemDate, condition.operator, compareDate, 'date');

            case 'month':
                const month = itemValue ? new Date(itemValue).getMonth() + 1 : null;
                return this.compareValues(month, condition.operator, condition.value);

            case 'year':
                const year = itemValue ? new Date(itemValue).getFullYear() : null;
                return this.compareValues(year, condition.operator, condition.value);

            case 'day':
                const day = itemValue ? new Date(itemValue).getDate() : null;
                return this.compareValues(day, condition.operator, condition.value);

            case 'time':
                const time = itemValue ? new Date(itemValue).toTimeString().split(' ')[0] : null;
                return this.compareValues(time, condition.operator, condition.value);

            default:
                return true;
        }
    }

    compareValues(a, operator, b) {
        if (a === null || a === undefined || b === null || b === undefined) {
            switch (operator) {
                case '=': return a === b;
                case '!=': return a !== b;
                default: return false;
            }
        }

        switch (operator) {
            case '=': return a == b;
            case '!=': return a != b;
            case '>': return a > b;
            case '<': return a < b;
            case '>=': return a >= b;
            case '<=': return a <= b;
            case 'LIKE':
                const searchTerm = String(b).replace(/%/g, '');
                return String(a).toLowerCase().includes(searchTerm.toLowerCase());
            default: return true;
        }
    }

    compareDates(a, operator, b, type = 'datetime') {
        if (!a || !b) return false;

        const aDate = new Date(a);
        const bDate = new Date(b);

        if (type === 'date') {
            aDate.setHours(0, 0, 0, 0);
            bDate.setHours(0, 0, 0, 0);
        }

        switch (operator) {
            case '=': return aDate.getTime() === bDate.getTime();
            case '!=': return aDate.getTime() !== bDate.getTime();
            case '>': return aDate.getTime() > bDate.getTime();
            case '<': return aDate.getTime() < bDate.getTime();
            case '>=': return aDate.getTime() >= bDate.getTime();
            case '<=': return aDate.getTime() <= bDate.getTime();
            default: return true;
        }
    }

    applyWebGroupBy(data) {
        const groups = new Map();

        data.forEach(item => {
            const key = this.groupByColumns.map(col => item[col]).join('|');

            if (!groups.has(key)) {
                groups.set(key, { ...item });
            } else {
                const existing = groups.get(key);
                Object.keys(item).forEach(key => {
                    if (typeof item[key] === 'number') {
                        existing[key] = (existing[key] || 0) + item[key];
                    }
                });
            }
        });

        return Array.from(groups.values());
    }

    applyWebHaving(data) {
        return data.filter(item => {
            return this.havings.every(h => {
                return this.compareValues(item[h.column], h.operator, h.value);
            });
        });
    }

    async insertWeb(data) {
        const allData = await databaseService.webGetAll(this.tableName) || [];

        const newItem = {
            ...data,
            id: data.id || this.generateId(),
            created_at: data.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        allData.push(newItem);
        await databaseService.webSave(this.tableName, allData);

        return {
            id: newItem.id,
            lastId: newItem.id,
            success: true,
            changes: 1
        };
    }

    async insertManyWeb(records) {
        const allData = await databaseService.webGetAll(this.tableName) || [];
        const newItems = records.map(record => ({
            ...record,
            id: record.id || this.generateId(),
            created_at: record.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
        }));

        allData.push(...newItems);
        await databaseService.webSave(this.tableName, allData);

        return {
            success: true,
            changes: newItems.length,
            lastId: newItems.length > 0 ? newItems[newItems.length - 1].id : null
        };
    }

    async updateWeb(data) {
        const allData = await databaseService.webGetAll(this.tableName) || [];
        let changes = 0;

        const updatedData = allData.map(item => {
            if (this.matchesWebWhere(item)) {
                changes++;
                return {
                    ...item,
                    ...data,
                    updated_at: new Date().toISOString()
                };
            }
            return item;
        });

        if (changes > 0) {
            await databaseService.webSave(this.tableName, updatedData);
        }

        return {
            success: true,
            changes
        };
    }

    async incrementWeb(column, amount = 1) {
        const allData = await databaseService.webGetAll(this.tableName) || [];
        let changes = 0;

        const updatedData = allData.map(item => {
            if (this.matchesWebWhere(item)) {
                changes++;
                const currentValue = parseFloat(item[column]) || 0;
                return {
                    ...item,
                    [column]: currentValue + amount,
                    updated_at: new Date().toISOString()
                };
            }
            return item;
        });

        if (changes > 0) {
            await databaseService.webSave(this.tableName, updatedData);
        }

        return {
            success: true,
            changes
        };
    }

    async deleteWeb() {
        const allData = await databaseService.webGetAll(this.tableName) || [];
        const filteredData = allData.filter(item => !this.matchesWebWhere(item));
        const changes = allData.length - filteredData.length;

        if (changes > 0) {
            await databaseService.webSave(this.tableName, filteredData);
        }

        return {
            success: true,
            changes
        };
    }

    matchesWebWhere(item) {
        if (!this.wheres.length) return false;

        let result = true;
        let lastWasOr = false;

        for (const w of this.wheres) {
            const matches = this.evaluateWebCondition(item, w);

            if (w.type === 'or') {
                if (lastWasOr) {
                    result = result || matches;
                } else {
                    result = matches;
                }
                lastWasOr = true;
            } else {
                if (lastWasOr) {
                    result = result && matches;
                } else {
                    result = matches;
                }
                lastWasOr = false;
            }
        }

        return result;
    }

    generateId() {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
            return crypto.randomUUID();
        }
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }




    // ========== RAW SQL METHODS ==========

    async raw(sql, bindings = []) {
        await this.ensureInitialized();

        let result;
        if (this.isWeb) {
            result = await this.rawWeb(sql, bindings);
        } else {
            result = await this.rawNative(sql, bindings);
        }

        this.resetState();
        return result;
    }


    async rawNative(sql, bindings = []) {
        const db = databaseService.getDB();

        try {
            console.log('🔍 Raw SQL:', sql, bindings);

            // Check if it's a SELECT query
            const isSelect = sql.trim().toLowerCase().startsWith('select');

            if (isSelect) {
                const result = await db.query(sql, bindings);
                return result.values || [];
            } else {
                // For INSERT, UPDATE, DELETE
                const result = await db.run(sql, bindings);
                return {
                    success: true,
                    changes: result.changes?.changes || 0,
                    lastId: result.lastId || null
                };
            }
        } catch (error) {
            console.error('❌ Raw SQL execution failed:', error);
            throw new Error(`Raw SQL execution failed: ${error.message}`);
        }
    }


    async rawWeb(sql, bindings = []) {
        try {
            console.log('🔍 Raw SQL (Web):', sql, bindings);

            // Parse the SQL to determine operation type
            const sqlLower = sql.trim().toLowerCase();

            if (sqlLower.startsWith('select')) {
                return await this.simulateSelectWeb(sql, bindings);
            } else if (sqlLower.startsWith('insert')) {
                return await this.simulateInsertWeb(sql, bindings);
            } else if (sqlLower.startsWith('update')) {
                return await this.simulateUpdateWeb(sql, bindings);
            } else if (sqlLower.startsWith('delete')) {
                return await this.simulateDeleteWeb(sql, bindings);
            } else {
                throw new Error(`Unsupported SQL operation: ${sql.substring(0, 50)}...`);
            }
        } catch (error) {
            console.error('❌ Raw SQL (Web) execution failed:', error);
            throw new Error(`Raw SQL (Web) execution failed: ${error.message}`);
        }
    }


    async simulateSelectWeb(sql, bindings = []) {
        // Extract table name from SQL
        const tableMatch = sql.match(/from\s+([a-z0-9_]+)/i);
        if (!tableMatch) {
            throw new Error('Could not determine table name from SQL');
        }

        const tableName = tableMatch[1];
        const allData = await databaseService.webGetAll(tableName) || [];

        // Very basic WHERE clause parsing (supports = only)
        let filteredData = allData;
        const whereMatch = sql.match(/where\s+(.+?)(?:order by|group by|limit|$)/i);

        if (whereMatch) {
            const whereClause = whereMatch[1];
            const conditions = whereClause.split(/\s+and\s+/i);

            filteredData = allData.filter(item => {
                return conditions.every((condition, index) => {
                    const conditionMatch = condition.match(/([a-z0-9_]+)\s*=\s*\?/i);
                    if (conditionMatch) {
                        const column = conditionMatch[1];
                        const value = bindings[index];
                        return item[column] == value;
                    }
                    return true;
                });
            });
        }

        // Basic column selection
        const columnMatch = sql.match(/select\s+(.+?)\s+from/i);
        if (columnMatch) {
            const columns = columnMatch[1].split(',').map(c => c.trim());

            if (columns[0] !== '*') {
                filteredData = filteredData.map(item => {
                    const selected = {};
                    columns.forEach(col => {
                        if (item[col] !== undefined) {
                            selected[col] = item[col];
                        }
                    });
                    return selected;
                });
            }
        }

        // Basic ORDER BY
        const orderMatch = sql.match(/order by\s+([a-z0-9_]+)\s*(asc|desc)?/i);
        if (orderMatch) {
            const column = orderMatch[1];
            const direction = orderMatch[2]?.toLowerCase() || 'asc';

            filteredData.sort((a, b) => {
                const aVal = a[column];
                const bVal = b[column];

                if (direction === 'asc') {
                    return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
                } else {
                    return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
                }
            });
        }

        // Basic LIMIT
        const limitMatch = sql.match(/limit\s+(\d+)/i);
        if (limitMatch) {
            const limit = parseInt(limitMatch[1]);
            filteredData = filteredData.slice(0, limit);
        }

        return filteredData;
    }


    async simulateInsertWeb(sql, bindings = []) {
        // Extract table name
        const tableMatch = sql.match(/insert into\s+([a-z0-9_]+)/i);
        if (!tableMatch) {
            throw new Error('Could not determine table name from SQL');
        }

        const tableName = tableMatch[1];
        const allData = await databaseService.webGetAll(tableName) || [];

        // Extract columns
        const columnsMatch = sql.match(/\(([^)]+)\)/);
        if (!columnsMatch) {
            throw new Error('Could not determine columns from SQL');
        }

        const columns = columnsMatch[1].split(',').map(c => c.trim());

        // Create new item
        const newItem = {
            id: this.generateId(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        columns.forEach((col, index) => {
            newItem[col] = bindings[index];
        });

        allData.push(newItem);
        await databaseService.webSave(tableName, allData);

        return {
            success: true,
            changes: 1,
            lastId: newItem.id
        };
    }


    async simulateUpdateWeb(sql, bindings = []) {
        // Extract table name
        const tableMatch = sql.match(/update\s+([a-z0-9_]+)/i);
        if (!tableMatch) {
            throw new Error('Could not determine table name from SQL');
        }

        const tableName = tableMatch[1];
        const allData = await databaseService.webGetAll(tableName) || [];

        // Extract SET clause
        const setMatch = sql.match(/set\s+(.+?)(?:where|$)/i);
        if (!setMatch) {
            throw new Error('Could not determine SET clause from SQL');
        }

        const setClause = setMatch[1];
        const setPairs = setClause.split(',').map(s => s.trim());

        // Extract WHERE clause
        const whereMatch = sql.match(/where\s+(.+?)(?:order by|group by|limit|$)/i);

        let changes = 0;
        let bindIndex = 0;

        const updatedData = allData.map(item => {
            let shouldUpdate = true;

            if (whereMatch) {
                const whereClause = whereMatch[1];
                // Very basic WHERE parsing (supports = only)
                const whereParts = whereClause.match(/([a-z0-9_]+)\s*=\s*\?/i);
                if (whereParts) {
                    const column = whereParts[1];
                    const value = bindings[bindings.length - 1]; // Last binding is for WHERE
                    shouldUpdate = item[column] == value;
                }
            }

            if (shouldUpdate) {
                changes++;
                const updated = { ...item };

                // Apply SET operations
                setPairs.forEach(set => {
                    const setParts = set.match(/([a-z0-9_]+)\s*=\s*\?/i);
                    if (setParts) {
                        const column = setParts[1];
                        updated[column] = bindings[bindIndex++];
                    }
                });

                updated.updated_at = new Date().toISOString();
                return updated;
            }

            return item;
        });

        if (changes > 0) {
            await databaseService.webSave(tableName, updatedData);
        }

        return {
            success: true,
            changes
        };
    }


    async simulateDeleteWeb(sql, bindings = []) {
        // Extract table name
        const tableMatch = sql.match(/delete from\s+([a-z0-9_]+)/i);
        if (!tableMatch) {
            throw new Error('Could not determine table name from SQL');
        }

        const tableName = tableMatch[1];
        const allData = await databaseService.webGetAll(tableName) || [];

        // Extract WHERE clause
        const whereMatch = sql.match(/where\s+(.+?)$/i);

        const filteredData = allData.filter(item => {
            if (!whereMatch) return false; // DELETE without WHERE deletes nothing for safety

            const whereClause = whereMatch[1];
            // Very basic WHERE parsing (supports = only)
            const whereParts = whereClause.match(/([a-z0-9_]+)\s*=\s*\?/i);
            if (whereParts) {
                const column = whereParts[1];
                const value = bindings[0];
                return !(item[column] == value);
            }

            return true;
        });

        const changes = allData.length - filteredData.length;

        if (changes > 0) {
            await databaseService.webSave(tableName, filteredData);
        }

        return {
            success: true,
            changes
        };
    }


    async rawFirst(sql, bindings = []) {
        const results = await this.raw(sql, bindings);
        return Array.isArray(results) ? results[0] || null : results;
    }


    async rawValue(sql, bindings = []) {
        const result = await this.rawFirst(sql, bindings);
        if (!result) return null;

        const values = Object.values(result);
        return values.length > 0 ? values[0] : null;
    }


    async rawStatement(sql, bindings = []) {
        return this.raw(sql, bindings);
    }

// ========== Additional Truncate method ==========
    // ========== TRUNCATE METHODS ==========

    async truncate() {
        await this.ensureInitialized();

        if (!this.tableName) {
            throw new Error('No table specified. Use table() method first.');
        }

        let result;
        if (this.isWeb) {
            result = await this.truncateWeb();
        } else {
            result = await this.truncateNative();
        }

        this.resetState(); // Reset internal state after truncation
        return result;
    }

    async truncateNative() {
        const db = databaseService.getDB();

        try {
            const sql = `DELETE FROM ${this.tableName}`;
            const result = await db.run(sql);

            // Reset autoincrement counter for SQLite
            await db.run(`DELETE FROM sqlite_sequence WHERE name = ?`, [this.tableName]);

            return {
                success: true,
                changes: result.changes?.changes || 0,
                message: `Table '${this.tableName}' truncated successfully`
            };
        } catch (error) {
            console.error('❌ Truncate failed:', error);
            throw new Error(`Failed to truncate table '${this.tableName}': ${error.message}`);
        }
    }

    async truncateWeb() {
        try {
            // For web/localStorage, just save an empty array
            await databaseService.webSave(this.tableName, []);

            return {
                success: true,
                changes: -1, // Indicates all records were removed
                message: `Table '${this.tableName}' truncated successfully`
            };
        } catch (error) {
            console.error('❌ Truncate (Web) failed:', error);
            throw new Error(`Failed to truncate table '${this.tableName}': ${error.message}`);
        }
    }
}

export { QueryBuilder };