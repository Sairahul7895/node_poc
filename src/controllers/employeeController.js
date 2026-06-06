const pool = require('../config/db');

const ALLOWED_FIELDS = ['EMPLOYEE_ID', 'EMPLOYEE_NAME', 'GENDER', 'ROLE'];

const createEmployee = async (req, res) => {
    const { EMPLOYEE_ID, EMPLOYEE_NAME, GENDER, ROLE } = req.body;

    if (!EMPLOYEE_ID || !EMPLOYEE_NAME || !GENDER || !ROLE) {
        return res.status(400).json({ message: 'All fields are required except ID' });
    }

    try {
        const query = `
            INSERT INTO "EMPLOYEES" ("EMPLOYEE_ID", "EMPLOYEE_NAME", "GENDER", "ROLE")
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;
        const values = [EMPLOYEE_ID, EMPLOYEE_NAME, GENDER, ROLE];
        const result = await pool.query(query, values);

        return res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ message: 'EMPLOYEE_ID already exists' });
        }
        return res.status(500).json({ message: error.message });
    }
};

const getAllEmployees = async (_req, res) => {
    try {
        const result = await pool.query('SELECT * FROM "EMPLOYEES" ORDER BY "ID" ASC');
        return res.status(200).json(result.rows);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const getEmployeeById = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid ID' });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM "EMPLOYEES" WHERE "ID" = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const updateEmployee = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid ID' });
    }

    const entries = Object.entries(req.body).filter(([key]) =>
        ALLOWED_FIELDS.includes(key)
    );

    if (entries.length === 0) {
        return res.status(400).json({
            message: 'No valid fields provided for update'
        });
    }

    const setClause = entries
        .map(([key], index) => `"${key}" = $${index + 1}`)
        .join(', ');

    const values = entries.map(([, value]) => value);
    values.push(id);

    try {
        const query = `
            UPDATE "EMPLOYEES"
            SET ${setClause}
            WHERE "ID" = $${values.length}
            RETURNING *
        `;

        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        return res.status(200).json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'EMPLOYEE_ID already exists'
            });
        }

        return res.status(500).json({ message: error.message });
    }
};

const deleteEmployee = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid ID' });
    }

    try {
        const result = await pool.query(
            'DELETE FROM "EMPLOYEES" WHERE "ID" = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        return res.status(200).json({
            message: 'Employee deleted successfully'
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
};