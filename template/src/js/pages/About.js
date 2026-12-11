import {button, div, h1, p, translate} from "aprog";
import instance from "../core/Instance.js";
import {Modal} from "../components/Modal/Modal.js";

export function About() {
    const version = `${translate("version")} ${instance.version}`;

    return div({
        className: "page",
        children: [
            h1({textContent: translate("about")}),
            p({textContent: version}),
            button({
                type: "button",
                textContent: translate("details"),
                onClick: () => Modal({title: instance.config.brand.title, message: version})
            })
        ]
    });
}
