import dotenv from "dotenv"
dotenv.config() 
import { app } from "./src/app.js"
import { connectToDB } from "./src/config/database.js"
import dns from "dns"

if (!process.env.RENDER) {
    try {
        dns.setServers(["8.8.8.8", "8.8.4.4"])
    } catch {
        // Ignore DNS override failures on restricted environments
    }
}

connectToDB()

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
