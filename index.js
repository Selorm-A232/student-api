const express = require('express');
const pool = require('./db')

const app = express();
const PORT = 3002;

const cors = require('cors');
app.use(cors());

app.use(express.json());

app.post('/api/students',async (req,res)=>{
    const{name, email, studentId, course, mealPlan}= req.body;

    if(!name || !email || !studentId || !course || !mealPlan){
        return res.status(400).json({error: "All fields are required!"})
    }
    
    try {
        const result = await pool.query(
            //Parametized placeholder (VALUES ($1, $2, $3, $4, $5))
            `INSERT INTO Students (name, email, student_id, course, meal_plan)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [name, email, studentId, course, mealPlan]
        );

        res.status(201).json({
            message: "Student registered successfully",
            students: result.rows[0]
        })
    } catch (error) {
        if(error == '23505'){
            return res.status(401).json({
                error: "Email or StudentId already exists"
            });
        }

        res.status(500).json({error:error.message})
    }
})


// GET all students
app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM students ORDER BY id`
        );

        res.status(200).json({
            message: "Students retrieved successfully",
            count: result.rows.length,
            students: result.rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE a student by id
app.put('/api/students/:id', async (req, res) => {
    const { id } = req.params;
    const { name, email, studentId, course, mealPlan } = req.body;

    if (!name || !email || !studentId || !course || !mealPlan) {
        return res.status(400).json({ error: "All fields are required!" });
    }

    try {
        const result = await pool.query(
            `UPDATE Students
             SET name = $1, email = $2, student_id = $3, course = $4, meal_plan = $5
             WHERE id = $6
             RETURNING *`,
            [name, email, studentId, course, mealPlan, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Student not found" });
        }

        res.status(200).json({
            message: "Student updated successfully",
            student: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: "Email or StudentId already exists"
            });
        }
        res.status(500).json({ error: error.message });
    }
});

// DELETE a student by id
app.delete('/api/students/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            `DELETE FROM Students WHERE id = $1 RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Student not found" });
        }

        res.status(200).json({
            message: "Student deleted successfully",
            student: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () =>{
    console.log(`server is running on http://localhost:${PORT}`)
})
