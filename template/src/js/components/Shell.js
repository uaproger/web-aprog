import {div, a, navi, translate} from "aprog";

function routeLink(route, label) {
    return a({
        href: route,
        textContent: translate(label),
        onClick: (event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            event.preventDefault();
            void navi(route);
        }
    });
}

export function Shell() {
    const main = document.createElement("main");
    main.id = "main";
    const navigation = document.createElement("nav");
    navigation.setAttribute("aria-label", translate("navigation"));
    navigation.append(routeLink("/", "home"), routeLink("/about", "about"));

    return {root: div({className: "shell min-h-screen", children: [navigation, main]}), main};
}
