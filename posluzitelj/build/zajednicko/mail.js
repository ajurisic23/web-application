import nodemailer from "nodemailer";
let mailer = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: "ajurisic23@student.foi.hr",
        pass: "lmsq ueor whlu soor ",
    },
    tls: {
        rejectUnauthorized: false,
    },
});
export async function posaljiMail(salje, prima, predmet, poruka) {
    let message = {
        from: salje,
        to: prima,
        subject: predmet,
        text: poruka,
    };
    let odgovor = await mailer.sendMail(message);
    //console.log(odgovor);
    return odgovor;
}
//# sourceMappingURL=mail.js.map