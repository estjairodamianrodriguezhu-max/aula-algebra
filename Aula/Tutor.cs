using System.Text.RegularExpressions;
namespace Aula;

public static class Tutor
{
    public static string Responder(string pregunta, Motor? m, int actual)
    {
        string q = pregunta.ToLowerInvariant().Replace('é', 'e').Replace('ó', 'o').Replace('á', 'a').Replace('í', 'i').Replace('ú', 'u');
        bool Es(string patron) => Regex.IsMatch(q, patron);
        var paso = m?.Pasos[actual];
        if (Es("jacobi|seidel|residuo")) return "Jacobi espera a terminar la vuelta para cambiar los valores. Gauss-Seidel usa cada resultado nuevo enseguida. El residuo mide cuánto falta para cumplir las ecuaciones. Ambos métodos pueden divergir.";
        if (Es("igualacion|reduccion")) return "Igualación despeja la misma variable en dos ecuaciones e iguala los resultados. Reducción multiplica las ecuaciones para cancelar una incógnita al restarlas.";
        if (Es(@"factoriza|\blu\b")) return "LU descompone la matriz, tras ordenar las filas, en dos matrices triangulares. Resuelve Ly = Pb y luego Ux = y.";
        if (Es("pivote")) return "Es un coeficiente no nulo que sirve para eliminar una incógnita en otras filas. Si es cero, busca debajo otra fila con una entrada distinta de cero en esa columna e intercámbialas.";
        if (Es("fraccion|decimal")) return "Usa denominador común para sumar. Por ejemplo, 1/2 + 1/3 = 3/6 + 2/6 = 5/6. Para dividir multiplica por el inverso del divisor, siempre que sea distinto de cero.";
        if (Es("signo|negativo")) return "Restar un negativo equivale a sumar. Por ejemplo, −8 − (−8) = 0. Multiplicar dos negativos da positivo.";
        if (Es("sin solucion|infinit|libre|incompatible")) return "Si aparece 0 = 5, hay contradicción. Si faltan pivotes y no hay contradicción, hay infinitas soluciones. Puedes elegir las variables libres y calcular las demás.\n" + m?.Resultado;
        if (Es("determin|cramer|cofactor"))
        {
            var d = m?.Pasos.FirstOrDefault(p => p.Titulo == "Determinante de A");
            return "En 2×2 usa ad − bc. En tamaños mayores, recorre la primera fila. Quita su fila y la columna de cada entrada, calcula el determinante restante y multiplica por la entrada con signos +, −, +, −… Suma los productos. Cramer divide cada determinante modificado entre el original, si es distinto de cero.\n" + (d?.Calculo ?? "Elige Cramer para ver los menores.");
        }
        if (Es("inversa")) return "Multiplicar Ax = b por A⁻¹ a la izquierda deja x = A⁻¹b. La inversa existe si el determinante es distinto de cero.";
        if (Es("metodo|recomien")) return "Para calcular a mano prueba Gauss. Para ver las variables aisladas, Gauss-Jordan. Para comparar determinantes, Cramer. LU permite reutilizar la factorización si cambia b.";
        if (m == null) return "Carga un ejercicio en Resolver para consultar una fila o pedir la explicación de un paso.";
        var num = Regex.Match(q, @"(paso|fila|columna|f)\s*(\d{1,3})");
        if (num.Success)
        {
            int i = int.Parse(num.Groups[2].Value) - 1;
            if (num.Groups[1].Value == "paso") return i >= 0 && i < m.Pasos.Count ? Explica(m.Pasos[i]) : $"Elige un paso entre 1 y {m.Pasos.Count}.";
            var a = paso!.Matriz;
            if (num.Groups[1].Value == "columna") return i >= 0 && i < a[0].Length ? "De arriba abajo en esta matriz: " + string.Join(", ", a.Select(r => r[i])) : "Esa columna no existe en este paso.";
            if (i < 0 || i >= a.Length) return "Revisa el número de fila de la matriz actual.";
            return a[i].Length == m.X.Length + 1 ? "La fila representa esta igualdad. La última entrada queda a la derecha.\n" + m.Ecuacion(a[i]) : "Entradas de esa fila de la matriz auxiliar: " + string.Join(", ", a[i]);
        }
        if (Es("compr|verific|resultado|solucion")) return m.Resultado + "\n" + Explica(m.Pasos.Last());
        if (Es("despej|sustit|x[1-5]"))
        {
            int j = Array.FindIndex(m.X, v => Regex.IsMatch(q, @"\b" + v + @"\b")); if (j < 0) j = 0;
            var s = m.Pasos.FirstOrDefault(p => p.Titulo == "Calcula " + m.X[j] || p.Titulo == "Despeja " + m.X[j]);
            return "Para aislar " + m.X[j] + " pasa los otros términos al lado opuesto cambiando el signo y divide por su coeficiente no nulo.\n" + (s != null ? Explica(s) : m.Resultado);
        }
        if (Es("paso|por que|ayuda|sale|entiendo|operacion|explica|como|sigue")) return Explica(paso!);
        return "Prueba con «explica el paso 3», «fila 2», «qué es un cofactor» o «cómo compruebo». Solo respondo temas programados de sistemas lineales.";
    }
    static string Explica(Paso p) => p.Titulo + "\n" + p.Motivo + "\n" + p.Calculo;
}
