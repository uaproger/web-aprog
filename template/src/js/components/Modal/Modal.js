import {button, h2, p, translate} from "aprog";

export function Modal({title, message}) {
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", title);
    const close = button({
        type: "button",
        textContent: translate("close"),
        onClick: () => dialog.close()
    });
    dialog.append(h2({textContent: title}), p({textContent: message}), close);
    dialog.addEventListener("close", () => dialog.remove(), {once: true});
    document.body.append(dialog);
    dialog.showModal();

    return dialog;
}
