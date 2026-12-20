import { Welcome } from "../welcome/welcome";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
    return [
        { title: "sidingin" },
        { name: "description", content: "Welcome to sidingin!" },
    ];
}

export default function Home() {
    return <Welcome />;
}
