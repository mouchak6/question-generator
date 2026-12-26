import { PDFParse } from "pdf-parse"
import { generateInterviewReport, generateResumePdf } from "../services/ai.service.js"
import { interviewReportModel } from "../models/interviewReport.model.js"

/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {
    let parser = null
    try {
        const { selfDescription = "", jobDescription = "" } = req.body

        if (!jobDescription.trim()) {
            return res.status(400).json({
                message: "Job description is required."
            })
        }

        if (!req.file && !selfDescription.trim()) {
            return res.status(400).json({
                message: "Please upload a resume PDF or provide a self-description."
            })
        }

        let resumeText = ""
        if (req.file?.buffer) {
            parser = new PDFParse({ data: req.file.buffer })
            const resumeContent = await parser.getText()
            resumeText = resumeContent?.text || ""
        }

        const interViewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription: selfDescription.trim(),
            jobDescription: jobDescription.trim()
        })

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription: selfDescription.trim(),
            jobDescription: jobDescription.trim(),
            ...interViewReportByAi
        })

        return res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        })
    } catch (err) {
        console.error("Generate Interview Report Error:", err)
        return res.status(500).json({
            message: err.message || "Failed to generate interview report."
        })
    } finally {
        if (parser) {
            await parser.destroy().catch(() => {})
        }
    }
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params

        const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        return res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        })
    } catch (err) {
        console.error("Get Interview Report Error:", err)
        return res.status(500).json({
            message: "Failed to fetch interview report."
        })
    }
}

/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

        return res.status(200).json({
            message: "Interview reports fetched successfully.",
            interviewReports
        })
    } catch (err) {
        console.error("Get All Interview Reports Error:", err)
        return res.status(500).json({
            message: "Failed to fetch interview reports."
        })
    }
}

/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewReportId,
            user: req.user.id
        })

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        const { resume, jobDescription, selfDescription } = interviewReport

        const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
        })

        return res.send(pdfBuffer)
    } catch (err) {
        console.error("Generate Resume PDF Error:", err)
        return res.status(500).json({
            message: "Failed to generate resume PDF."
        })
    }
}

/**
 * @description Controller to delete an interview report belonging to logged in user.
 */
async function deleteInterviewReportController(req, res) {
    try {
        const { interviewId } = req.params

        const deletedReport = await interviewReportModel.findOneAndDelete({
            _id: interviewId,
            user: req.user.id
        })

        if (!deletedReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        return res.status(200).json({
            message: "Interview report deleted successfully.",
            deletedId: deletedReport._id
        })
    } catch (err) {
        console.error("Delete Interview Report Error:", err)
        return res.status(500).json({
            message: "Failed to delete interview report."
        })
    }
}

export const interviewController = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController,
    deleteInterviewReportController
}
