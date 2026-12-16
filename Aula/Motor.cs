namespace Aula;

public record Paso(string Titulo, string Motivo, string Calculo, Q[][] Matriz, int Fila = -1);
public partial class Motor(Sistema sistema)
{
    public static readonly string[] Metodos = ["Gauss-Jordan", "Eliminación de Gauss", "Sustitución", "Igualación", "Reducción", "Regla de Cramer", "Matriz inversa", "Factorización LU", "Jacobi", "Gauss-Seidel"];
    public List<Paso> Pasos { get; } = [];
    public string Resultado { get; private set; } = "";
    public Q[]? Solucion { get; private set; }
    public string[] X => sistema.X;
    int N => X.Length;
    Q[][] A => sistema.A;
    IEnumerable<int> I => Enumerable.Range(0, N);
    static Q[][] Copia(Q[][] a) => a.Select(r => r.ToArray()).ToArray();
    static Q Suma(IEnumerable<Q> v) => v.Aggregate((Q)0, (a, b) => a + b);
    void Add(string titulo, string motivo, string calculo, Q[][] a, int fila = -1) => Pasos.Add(new(titulo, motivo, calculo, Copia(a), fila));
    public string Ecuacion(Q[] r)
    {
        string s = "";
        foreach (int j in I.Where(j => !r[j].Cero))
        {
            var c = r[j]; s += c.Neg ? " − " : s == "" ? "" : " + "; if (c.Neg) c = -c;
            s += (c.ToString() == "1" ? "" : c.ToString()) + X[j];
        }
        return (s == "" ? "0" : s.Trim()) + " = " + r[N];
    }
    string Despeje(Q[] r, int j) => X[j] + " = (" + r[N] + string.Concat(I.Where(l => l != j && !r[l].Cero).Select(l => $" − ({r[l]})·{X[l]}")) + $") / ({r[j]})";
    public void Resolver(int modo)
    {
        Pasos.Clear(); Solucion = null; Resultado = "";
        Add("Construye la matriz aumentada", "Reúne las incógnitas a la izquierda y las constantes a la derecha. Escribe 0 cuando falte una variable. La columna b contiene los términos independientes.", string.Join("\n", A.Select(Ecuacion)), A);
        if (modo is 8 or 9) Iterar(modo == 9); else if (modo is 5 or 6) Determinantes(modo); else Eliminar(modo);
        if (Solucion is { } sol)
        {
            Resultado = string.Join("    ", I.Select(j => $"{X[j]} = {sol[j]}"));
            var pruebas = Comprobaciones().Select((fila,i)=>$"F{i+1}   {fila.Calculo} = {fila.Esperado} ✓");
            Add("Comprueba la solución", "Sustituye los valores en cada ecuación inicial. Cada suma debe coincidir con su término independiente.", string.Join("\n", pruebas), A);
        }
    }
    public record Comprobacion(string Ecuacion, string Calculo, Q Suma, Q Esperado);

    public IEnumerable<Comprobacion> Comprobaciones()
    {
        if (Solucion is not { } sol) yield break;
        foreach (var fila in A)
        {
            var indices = I.Where(j => !fila[j].Cero).ToArray();
            var productos = indices.Select(j => fila[j] * sol[j]).ToArray();
            var suma = Suma(productos);
            if (!(suma - fila[N]).Cero) throw new InvalidOperationException("La comprobación no coincide.");
            string calculo = string.Join(" + ", indices.Select(j => $"({fila[j]})·({sol[j]})"));
            calculo += "\n= " + string.Join(" + ", productos.Select(v => v.Neg ? $"({v})" : v.ToString()));
            yield return new(Ecuacion(fila), calculo, suma, fila[N]);
        }
    }

    // En LU, la última columna acumula la solución de Ly = Pb.
    void Eliminar(int modo)
    {
        var a = Copia(A); List<int> piv = []; var L = I.Select(i => I.Select(j => (Q)(i == j ? 1 : 0)).ToArray()).ToArray(); var orden = I.ToArray();
        foreach (int j in I)
        {
            int k = piv.Count, p = I.FirstOrDefault(i => i >= k && !a[i][j].Cero, -1);
            if (p < 0) { Add($"Columna {X[j]} sin pivote", "No queda ninguna fila con coeficiente distinto de cero en esta columna. Continúa con la siguiente.", "Posible variable libre: " + X[j], a); continue; }
            piv.Add(j);
            if (p != k)
            {
                (a[k], a[p]) = (a[p], a[k]); (orden[k], orden[p]) = (orden[p], orden[k]);
                for (int h = 0; h < k; h++) (L[k][h], L[p][h]) = (L[p][h], L[k][h]);
                Add($"F{k + 1} ↔ F{p + 1}", "El pivote era cero. Intercambia las dos ecuaciones para poder dividir.", "Nuevo pivote = " + a[k][j], a, k);
            }
            var pivot = a[k][j];
            if (modo == 0 && !(pivot - 1).Cero)
            {
                var old = a[k]; a[k] = old.Select(v => v / pivot).ToArray();
                Add($"F{k + 1} ÷ ({pivot})", "Divide toda la fila, incluida b, para convertir el pivote en 1.", string.Join("\n", old.Select((v, l) => $"{v} ÷ ({pivot}) = {a[k][l]}")), a, k); pivot = 1;
            }
            if (modo == 2) Add("Despeja " + X[j], "Pasa los demás términos al otro lado y divide entre el coeficiente de la incógnita.", Ecuacion(a[k]) + "\n" + Despeje(a[k], j), a, k);
            foreach (int i in I.Where(i => (modo == 0 ? i != k : i > k) && !a[i][j].Cero))
            {
                var r = a[i]; var c = r[j]; var m = c / pivot; L[i][k] = m;
                Q u = modo switch { 3 => (Q)1 / c, 4 => pivot, _ => 1 };
                Q v = modo switch { 3 => (Q)1 / pivot, 4 => c, _ => m };
                string why = modo switch
                {
                    2 => $"Reemplaza {X[j]} en F{i + 1} por el despeje anterior. Multiplica por {c} y reúne los términos semejantes.",
                    3 => $"Despeja {X[j]} en ambas filas. Como sus valores son iguales, iguala los dos miembros derechos y agrupa términos.",
                    4 => "Multiplica en cruz y resta. Los coeficientes de la variable elegida se cancelan sin dividir.",
                    7 => $"Guarda el multiplicador {m} en L[{i + 1},{k + 1}]. Resta ese múltiplo de la fila pivote para formar U y actualizar b.",
                    _ => $"Para anular {X[j]} en F{i + 1}, divide {c} entre el pivote {pivot}. Resta {m} veces la fila pivote, incluida b."
                };
                var intro = modo switch { 2 => Ecuacion(r) + "\n" + Despeje(a[k], j) + "\n", 3 => Despeje(r, j) + "\n" + Despeje(a[k], j) + "\n", _ => "" };
                a[i] = r.Select((z, l) => u * z - v * a[k][l]).ToArray();
                Add($"F{i + 1} ← ({u}) F{i + 1} − ({v}) F{k + 1}", why, intro + string.Join("\n", r.Select((z, l) => $"{(l == N ? "b" : X[l])}   ({u})·({z}) − ({v})·({a[k][l]}) = {a[i][l]}")) + "\n" + Ecuacion(a[i]), a, i);
            }
        }
        int bad = I.FirstOrDefault(i => I.All(j => a[i][j].Cero) && !a[i][N].Cero, -1);
        if (bad >= 0) { Resultado = "Sin solución"; Add(Resultado, "Una igualdad imposible contradice el sistema.", Ecuacion(a[bad]), a, bad); return; }
        if (piv.Count < N)
        {
            if (modo != 0) { Add("Clasifica el sistema", "Faltan pivotes. Para expresar las soluciones con parámetros, reducimos la matriz inicial con Gauss-Jordan.", "", A); Eliminar(0); return; }
            var free = I.Except(piv).ToArray();
            Resultado = "Infinitas soluciones · libres: " + string.Join(", ", free.Select(j => X[j]));
            Add("Solución paramétrica", "Elige cualquier valor real para cada variable libre. Las otras quedan determinadas por estas expresiones.", string.Join("\n", piv.Select((j, i) => Despeje(a[i], j))), a); return;
        }
        if (modo == 7) Add("PA = LU", "L reúne los multiplicadores. U es la parte izquierda de la matriz triangular y la última columna es y. Ahora resuelve Ux = y.", "Orden de filas de PA: " + string.Join(", ", orden.Select(i => i + 1)) + "\ny = " + string.Join(", ", a.Select(r => r[N])), L);
        var sol = new Q[N];
        for (int j = N - 1; j >= 0; j--)
        {
            var known = I.Where(l => l > j && !a[j][l].Cero).ToArray();
            sol[j] = (a[j][N] - Suma(known.Select(l => a[j][l] * sol[l]))) / a[j][j];
            if (modo != 0) Add("Calcula " + X[j], "Sustituye las incógnitas conocidas y divide entre el coeficiente que queda.", Ecuacion(a[j]) + "\n" + X[j] + " = (" + a[j][N] + string.Concat(known.Select(l => $" − ({a[j][l]})·({sol[l]})")) + $") / ({a[j][j]}) = {sol[j]}", a, j);
        }
        if (modo == 0) Add("Lee la última columna", "La izquierda es la identidad. Cada fila ya tiene una sola incógnita con coeficiente 1.", string.Join("\n", a.Select(Ecuacion)), a);
        Solucion = sol;
    }
    static Q[][] Menor(Q[][] a, int i, int j) => a.Where((_, k) => i != k).Select(r => r.Where((_, l) => j != l).ToArray()).ToArray();
    static Q Cof(Q[][] a, int i, int j) => ((i + j) % 2 == 0 ? 1 : -1) * Det(Menor(a, i, j));
    static Q Det(Q[][] a) => a.Length == 1 ? a[0][0] : Suma(a[0].Select((v, j) => v * Cof(a, 0, j)));
    static string Expansion(Q[][] a) => string.Join(" + ", a[0].Select((v, j) => $"({v})·({Cof(a, 0, j)})")) + " = " + Det(a);
    void Determinantes(int modo)
    {
        var a = A.Select(r => r[..N]).ToArray(); var d = Det(a);
        void Explicar(Q[][] b, string label)
        {
            foreach (int j in I)
            {
                var sub = Menor(b, 0, j);
                Add($"Cofactor 1,{j + 1} de {label}", "Elimina la primera fila y la columna indicada. Expande el menor por su primera fila y aplica el signo alterno al resultado.", Expansion(sub) + $"\nC(1,{j + 1}) = {(j % 2 == 0 ? "+" : "−")}({Det(sub)}) = {Cof(b, 0, j)}", sub);
            }
            Add($"Determinante de {label}", "Multiplica las entradas de la primera fila por sus cofactores y suma.", Expansion(b), b);
        }
        Explicar(a, "A");
        if (d.Cero) { Add("Determinante cero", "No podemos dividir entre cero. Continuamos con Gauss-Jordan para distinguir contradicción y variables libres.", "det(A) = 0", a); Eliminar(0); return; }
        var sol = new Q[N];
        if (modo == 5) foreach (int j in I)
        {
            var b = Copia(a); foreach (int i in I) b[i][j] = A[i][N];
            Add($"Reemplaza la columna de {X[j]}", "Conserva las demás columnas e inserta b en la posición de la incógnita.", "b = " + string.Join(", ", A.Select(r => r[N])), b);
            Explicar(b, "A" + (j + 1)); sol[j] = Det(b) / d; Add("Calcula " + X[j], "Divide el nuevo determinante entre el original.", $"{X[j]} = {Det(b)} / ({d}) = {sol[j]}", b);
        }
        else
        {
            var c = I.Select(i => I.Select(j => Cof(a, i, j)).ToArray()).ToArray();
            foreach (int i in I) Add($"Cofactores de la fila {i + 1}", "Suprime la fila y columna correspondientes. Usa signo positivo si los índices suman un número par y negativo en caso contrario.", string.Join("\n", I.Select(j => $"C({i + 1},{j + 1}) = (−1)^{i + j + 2} · ({Det(Menor(a, i, j))}) = {c[i][j]}")), c, i);
            var inv = I.Select(i => I.Select(j => c[j][i] / d).ToArray()).ToArray();
            Add("Calcula la inversa", "Transpón los cofactores y divide cada elemento entre el determinante.", $"A⁻¹ = Cᵀ / ({d})", inv);
            foreach (int i in I) { sol[i] = Suma(I.Select(j => inv[i][j] * A[j][N])); Add("Calcula " + X[i], "Multiplica la fila resaltada de la inversa por la columna b y suma.", string.Join(" + ", I.Select(j => $"({inv[i][j]})·({A[j][N]})")) + " = " + sol[i], inv, i); }
        }
        Solucion = sol;
    }
}
