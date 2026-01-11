// โหลด environment variables จากไฟล์ .env
require('dotenv').config();
const readline = require('readline'); // เรียกใช้ module สำหรับรับค่าจากคีย์บอร์ด

// นำเข้า Library ของ Supabase
const { createClient } = require('@supabase/supabase-js');

// กำหนด URL และ Key (ดึงมาจากไฟล์ .env)
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

// สร้าง interface สำหรับรับข้อมูลจาก Terminal
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (question) => new Promise(resolve => rl.question(question, resolve));

async function main() {
    // 1. เชื่อมต่อ Supabase
    if (!supabaseUrl || !supabaseKey) {
        console.error("Error: Supabase URL or Key is missing.");
        rl.close();
        return;
    }
    const supabase = createClient(supabaseUrl, supabaseKey);
    console.log("Supabase connected! พร้อมใช้งาน...");

    // 2. วนลูปแสดงเมนู
    while (true) {
        console.log("\n=========================");
        console.log("    MENU (เมนูหลัก)      ");
        console.log("=========================");
        console.log("1. ➕ เพิ่มข้อมูล (Add)");
        console.log("2. 🗑️ ลบข้อมูล (Delete)");
        console.log("3. 👁️ ดูข้อมูลทั้งหมด (View)");
        console.log("4. 👋 ออกจากโปรแกรม (Exit)");
        console.log("=========================");

        const choice = await ask("เลือกเมนู (พิมพ์เลข 1-4): ");

        if (choice === '1') {
            const task = await ask("📝 พิมพ์สิ่งที่ต้องทำ: ");
            process.stdout.write("⏳ กำลังเพิ่มข้อมูล...");
            const { data, error } = await supabase
                .from('todos')
                .insert([{ task: task }])
                .select();

            if (error) console.error("\n❌ Error:", error.message);
            else console.log("\n✅ เพิ่มข้อมูลสำเร็จ ID:", data[0].id);

        } else if (choice === '2') {
            await viewAllTasks(supabase); // โชว์ก่อนลบ

            const idInput = await ask("🗑️ ใส่ ID ที่ต้องการลบ: ");
            if (idInput.trim() !== '') {
                process.stdout.write("⏳ กำลังลบ...");
                const { error } = await supabase
                    .from('todos')
                    .delete()
                    .eq('id', idInput);

                if (error) console.error("\n❌ Error:", error.message);
                else console.log(`\n✅ ลบ ID ${idInput} เรียบร้อย!`);
            }

        } else if (choice === '3') {
            await viewAllTasks(supabase);

        } else if (choice === '4') {
            console.log("👋 บ๊ายบาย!");
            break;

        } else {
            console.log("⚠️  เลือกไม่ถูก กรุณาลองใหม่");
        }
    }
    rl.close();
}

// ฟังก์ชันแยกออกมาสำหรับดึงข้อมูลและแสดงผล
async function viewAllTasks(supabase) {
    console.log("\n⏳ กำลังดึงข้อมูลจาก Supabase..."); // Loading...

    const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('id', { ascending: true });

    if (error) {
        console.error("❌ Error reading data:", error.message);
    } else {
        console.log("---------------------------------");
        console.log("    📋 รายการสิ่งที่ต้องทำ (Todos)    ");
        console.log("---------------------------------");

        if (data.length === 0) {
            console.log("⚪ ตารางว่างเปล่า! (ลองกด 1 เพื่อเพิ่มข้อมูลดูนะ)");
        } else {
            data.forEach(item => {
                console.log(`✅ [ID: ${item.id}] ${item.task}`);
            });
        }
        console.log("---------------------------------");
    }
}

main();