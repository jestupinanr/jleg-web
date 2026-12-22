import { Apartar } from "@/components/Apartar";
import { Hombre } from "@/components/Hombre";
import { Jogger } from "@/components/Jogger";
import { Mujer } from "@/components/Mujer";
import { Pie } from "@/components/Pie";
import { Recorrido } from "@/components/Recorrido";

export default function Inicio() {
  return (
    <>
      <main>
        <Recorrido />
        <Hombre />
        <Mujer />
        <Jogger />
        <Apartar />
      </main>
      <Pie />
    </>
  );
}
