using System.Numerics;
using System.Text.RegularExpressions;
namespace Aula;

// El valor por defecto de una celda representa 0/1.
public readonly struct Q
{
    readonly BigInteger a, b;
    BigInteger D => b.IsZero ? 1 : b;
    public double Aproximacion => (double)a / (double)D;
    public bool Cero => a.IsZero;
    public bool Neg => a.Sign < 0;
    public Q(BigInteger p, BigInteger d)
    {
        if (d.IsZero) throw new FormatException("No puedes dividir entre cero. Cambia el denominador.");
        var m = BigInteger.GreatestCommonDivisor(p, d) * d.Sign;
        a = p / m; b = d / m;
    }
    public static implicit operator Q(int v) => new(v, 1);
    public static Q operator +(Q x, Q y) => new(x.a * y.D + y.a * x.D, x.D * y.D);
    public static Q operator -(Q x) => new(-x.a, x.D);
    public static Q operator -(Q x, Q y) => x + (-y);
    public static Q operator *(Q x, Q y) => new(x.a * y.a, x.D * y.D);
    public static Q operator /(Q x, Q y) => new(x.a * y.D, x.D * y.a);
    public override string ToString() => D.IsOne ? a.ToString() : $"{a}/{D}";
    public static Q Leer(string s)
    {
        s = s.Trim().Replace(',', '.').Replace('−', '-');
        if (s.Length > 100 || !Regex.IsMatch(s, @"^[+-]?(?:\d+/\d+|\d*\.?\d+)$")) throw new FormatException("Usa un entero, decimal o fracción como -3/2.");
        if (s.Contains('/')) return new(BigInteger.Parse(s.Split('/')[0]), BigInteger.Parse(s.Split('/')[1]));
        return new(BigInteger.Parse(s.Replace(".", "")), BigInteger.Pow(10, s.Contains('.') ? s.Split('.')[1].Length : 0));
    }
}
public record Sistema(string[] X, Q[][] A)
{
    public static Sistema Leer(string texto, bool posiciones = false)
    {
        if (texto.Length > 2400) throw new FormatException("Acorta el ejercicio a 2400 caracteres.");
        var lines = Regex.Matches(texto, @"[^\n;]+").Cast<Match>().Where(m => m.Value.Trim() != "").ToArray();
        int n = lines.Length;
        if (n is not (4 or 5)) throw new FormatException($"Hay {n} ecuaciones. Escribe 4 o 5, una por renglón.");
        List<string> names = []; List<Q[]> rows = [];
        bool indexed = Regex.IsMatch(texto, @"[xX]_?[\d₀-₉]");
        foreach (var line in lines)
        {
            string s = line.Value.ToLowerInvariant().Replace('−', '-').Replace('×', '*').Replace('·', '*').Replace(',', '.');
            for (int k = 0; k <= 9; k++) s = s.Replace("₀₁₂₃₄₅₆₇₈₉"[k], (char)('0' + k));
            int start = Regex.Match(s, @"^\s*(?:\(\d+\)\s+|\d+[:)]|\d+\.\s+|f\d+:)").Length;
            var tokens = Regex.Matches(s[start..], @"\d*\.\d+|\d+|[a-z](?:_?\d+)?|\S");
            int p = 0, count = 0; bool right = false;
            string Peek() => p < tokens.Count ? tokens[p].Value : "";
            FormatException Error(string why)
            {
                int at = line.Index + (p < tokens.Count ? start + tokens[p].Index : s.Length);
                return new($"Línea {1 + texto[..at].Count(c => c == '\n')}, columna {at - texto[..at].LastIndexOf('\n')} · {why}");
            }
            bool Take(string v) { if (Peek() != v) return false; p++; return true; }
            Q[] Scale(Q[] a, Q m) => a.Select(v => v * m).ToArray();
            bool Variable(Q[] a) => a.Take(n).Any(v => !v.Cero);
            Q[] Atom(int depth)
            {
                if (depth > 25) throw Error("Simplifica los paréntesis.");
                var a = new Q[n + 1]; string v = Peek();
                if (Take("(")) { a = Expr(depth + 1); if (!Take(")")) throw Error("Cierra el paréntesis con )."); return a; }
                if (Regex.IsMatch(v, @"^[\d.]")) { try { a[n] = Q.Leer(v); } catch (FormatException e) { throw Error(e.Message); } p++; return a; }
                if (!Regex.IsMatch(v, "^[a-z]")) throw Error("Falta un término. Revisa los signos y escribe un número o una variable.");
                v = v.Replace("_", "");
                if (posiciones) { if (right || v != "x") throw Error("Usa x sin índice a la izquierda. Incluye 0x para cada columna ausente."); v = "x" + (++count); }
                else if (v == "x" && indexed) throw Error("Falta el índice de x. Escribe x1, x2, etc.");
                if (v.StartsWith('x') && v.Length > 1 && !Enumerable.Range(1, n).Any(i => v == "x" + i)) throw Error($"Revisa el índice. Usa x1 hasta x{n}.");
                if (!names.Contains(v)) names.Add(v);
                if (names.Count > n) throw Error($"Hay más de {n} incógnitas. Revisa la letra {v}.");
                a[names.IndexOf(v)] = 1; p++; return a;
            }
            Q[] Product(int depth)
            {
                var a = Atom(depth);
                while (true)
                {
                    bool div = Take("/");
                    if (!div && !Take("*") && !(Regex.IsMatch(tokens[p - 1].Value, @"^[\d.]") && Regex.IsMatch(Peek(), @"^[a-z(]"))) break;
                    int sign = Take("-") ? -1 : 1;
                    var b = Scale(Atom(depth), sign);
                    if (div) { if (Variable(b) || b[n].Cero) throw Error("Divide solo entre números distintos de cero."); a = Scale(a, (Q)1 / b[n]); }
                    else { if (Variable(a) && Variable(b)) throw Error("El producto de incógnitas no es lineal. Revisa si falta un +."); a = Variable(b) ? Scale(b, a[n]) : Scale(a, b[n]); }
                }
                return a;
            }
            Q[] Expr(int depth)
            {
                int sign = Take("-") ? -1 : 1; if (sign == 1) Take("+");
                var a = Scale(Product(depth), sign);
                while (Peek() is "+" or "-") { sign = Take("-") ? -1 : 1; if (sign == 1) p++; var b = Product(depth); for (int i = 0; i <= n; i++) a[i] += sign * b[i]; }
                return a;
            }
            var row = Expr(0);
            if (!Take("=")) throw Error(Peek() == "" ? "Falta = y el resultado." : "Se esperaba = o un operador. Usa + o − entre términos y evita potencias.");
            right = true; var rhs = Expr(0);
            if (Peek() != "") throw Error("Sobra «" + Peek() + "». Revisa signos y separa las ecuaciones.");
            if (posiciones && count != n) throw Error($"Escribe {n} términos con x. Usa 0x donde falte uno.");
            for (int i = 0; i <= n; i++) row[i] -= rhs[i]; row[n] = -row[n]; rows.Add(row);
        }
        if (names.Count > 0 && names.All(v => Regex.IsMatch(v, "^x[1-5]$"))) for (int j = 1; j <= n; j++) { if (!names.Contains("x" + j)) names.Add("x" + j); }
        if (names.Count != n) throw new FormatException($"Detecté {names.Count} incógnitas ({string.Join(", ", names)}). Si falta una, inclúyela con coeficiente 0 o activa el modo por posición.");
        var order = names.OrderBy(v => v.Length == 1 && "xyzwv".Contains(v) ? "0" + "xyzwv".IndexOf(v) : v).ToArray();
        return new(order, rows.Select(row => order.Select(v => row[names.IndexOf(v)]).Append(row[n]).ToArray()).ToArray());
    }
}
