namespace Aula;

public partial class Motor
{
    // Las iteraciones son aproximadas. Se contrastan con una solución racional.
    void Iterar(bool seidel)
    {
        var x = new double[N];
        var a = A.Select(r => r.Select(q => q.Aproximacion).ToArray()).ToArray();
        string fin = "Se alcanzó el límite de 35 iteraciones.";
        if (a.Any(r => r.Any(v => !double.IsFinite(v))) || I.Any(j => a[j][j] == 0))
            fin = "La diagonal contiene un cero o hay valores fuera del rango numérico. No se puede aplicar esta iteración con este orden.";
        else
        {
            Add("Arranca desde cero", seidel ? "Usa inmediatamente los valores nuevos en cada fila." : "Usa solo los valores de la vuelta anterior hasta completar toda la vuelta.",
                string.Join("\n", I.Select(j => Despeje(A[j], j))), A);
            for (int k = 1; k <= 35; k++)
            {
                var antes = x.ToArray();
                var valores = seidel ? x : antes;
                var lineas = new List<string>();
                foreach (int i in I)
                {
                    var otros = I.Where(j => j != i && a[i][j] != 0).ToArray();
                    var formula = string.Concat(otros.Select(j => $" − ({A[i][j]})·({valores[j]:G7})"));
                    x[i] = (a[i][N] - otros.Sum(j => a[i][j] * valores[j])) / a[i][i];
                    lineas.Add($"{X[i]} ≈ ({A[i][N]}{formula}) / ({A[i][i]}) ≈ {x[i]:G7}");
                }
                double error = I.Max(i => Math.Abs(a[i][N] - I.Sum(j => a[i][j] * x[j])));
                if (!double.IsFinite(error) || error > 1e15) { fin = "El residuo creció demasiado. Detenemos el cálculo sin afirmar convergencia."; break; }
                Add($"Iteración {k}", "Sustituye en las ecuaciones y mide la mayor diferencia absoluta entre Ax y b. Buscamos un residuo menor que 0,000001.", string.Join("\n", lineas) + $"\nResiduo máximo ≈ {error:G5}", A);
                if (error < 1e-6) { fin = "El residuo ya es menor que la tolerancia. Esto por sí solo no demuestra unicidad."; break; }
            }
        }
        Add("Verificación exacta", fin, "Ahora usa Gauss-Jordan para obtener la respuesta exacta y clasificar el sistema.", A);
        Eliminar(0);
    }
}
