"""Exact unchanged pure parser/helper span from reviewed metadata checker46eb."""
from pathlib import Path
import hashlib,json,math,struct
def sha(data):
    return hashlib.sha256(data).hexdigest()


def file_info(path):
    path = Path(path)
    h, size = hashlib.sha256(), 0
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1048576), b''):
            h.update(block)
            size += len(block)
    return {'path': str(path), 'bytes': size, 'sha256': h.hexdigest()}


class JSONSpans:
    """Strict string-aware BYTE parser; retain number lexemes and member spans.

    No brace regex, float reserialization, JS eval or candidate imports. Duplicate
    decoded keys reject, including escaped aliases of referenceFK.
    """
    def __init__(self, data, offset=0):
        self.data, self.i, self.nodes = data, offset, {}

    def ws(self):
        while self.i < len(self.data) and self.data[self.i] in b' \t\r\n':
            self.i += 1

    def string(self):
        start = self.i
        if self.data[self.i] != 34:
            raise ValueError('Expected JSON string at byte '+str(self.i))
        self.i += 1
        while self.i < len(self.data):
            c = self.data[self.i]
            if c == 34:
                self.i += 1
                return json.loads(self.data[start:self.i].decode('utf-8')), start, self.i
            if c == 92:
                self.i += 2  # JSON decoder validates escaped character/Unicode syntax.
            elif c < 32:
                raise ValueError('Unescaped JSON control character')
            else:
                self.i += 1
        raise ValueError('Unterminated JSON string')

    def value(self, path=()):
        self.ws()
        start = self.i
        if self.i >= len(self.data):
            raise ValueError('Missing JSON value')
        c, members = self.data[self.i], None
        if c == 123:
            self.i += 1
            value, members, previous_comma = {}, [], None
            self.ws()
            if self.i < len(self.data) and self.data[self.i] != 125:
                while True:
                    self.ws()
                    key, key_start, _ = self.string()
                    if key in value:
                        raise ValueError('Duplicate decoded JSON key at '+repr(path+(key,)))
                    self.ws()
                    if self.data[self.i:self.i+1] != b':':
                        raise ValueError('Missing JSON colon')
                    self.i += 1
                    child = self.value(path+(key,))
                    value[key] = child['value']
                    member = {'key': key, 'start': key_start, 'end': child['end'],
                              'previousComma': previous_comma, 'followingComma': None}
                    members.append(member)
                    self.ws()
                    if self.data[self.i:self.i+1] == b',':
                        member['followingComma'] = self.i
                        previous_comma = self.i
                        self.i += 1
                        continue
                    break
            if self.data[self.i:self.i+1] != b'}':
                raise ValueError('Missing JSON object close')
            self.i += 1
        elif c == 91:
            self.i += 1
            value = []
            self.ws()
            if self.data[self.i:self.i+1] != b']':
                while True:
                    value.append(self.value(path+(len(value),))['value'])
                    self.ws()
                    if self.data[self.i:self.i+1] == b',':
                        self.i += 1
                        continue
                    break
            if self.data[self.i:self.i+1] != b']':
                raise ValueError('Missing JSON array close')
            self.i += 1
        elif c == 34:
            value, _, _ = self.string()
        elif c in b'-0123456789':
            if c == 45:
                self.i += 1
            if self.data[self.i:self.i+1] == b'0':
                self.i += 1
            elif self.i < len(self.data) and 49 <= self.data[self.i] <= 57:
                while self.i < len(self.data) and 48 <= self.data[self.i] <= 57:
                    self.i += 1
            else:
                raise ValueError('Invalid JSON integer')
            if self.data[self.i:self.i+1] == b'.':
                self.i += 1
                digits = self.i
                while self.i < len(self.data) and 48 <= self.data[self.i] <= 57:
                    self.i += 1
                if self.i == digits:
                    raise ValueError('Invalid JSON fraction')
            if self.data[self.i:self.i+1] in (b'e', b'E'):
                self.i += 1
                if self.data[self.i:self.i+1] in (b'+', b'-'):
                    self.i += 1
                digits = self.i
                while self.i < len(self.data) and 48 <= self.data[self.i] <= 57:
                    self.i += 1
                if self.i == digits:
                    raise ValueError('Invalid JSON exponent')
            value = json.loads(self.data[start:self.i].decode('ascii'))
            if isinstance(value, float) and not math.isfinite(value):
                raise ValueError('Non-finite JSON number')
        else:
            for token, result in [(b'true', True), (b'false', False), (b'null', None)]:
                if self.data[self.i:self.i+len(token)] == token:
                    self.i += len(token)
                    value = result
                    break
            else:
                raise ValueError('Invalid JSON value at byte '+str(self.i))
        node = {'start': start, 'end': self.i, 'value': value, 'members': members}
        self.nodes[path] = node
        return node


def parse_json(data):
    p = JSONSpans(data)
    node = p.value()
    p.ws()
    if p.i != len(data):
        raise ValueError('Trailing JSON content')
    return node['value'], p


def parse_motion(data):
    starts, at = [], 0
    for line in data.splitlines(keepends=True):
        if line.startswith(b'export default '):
            starts.append(at+len(b'export default '))
        at += len(line)
    if len(starts) != 1:
        raise ValueError('Expected exactly one generated export-default line')
    p = JSONSpans(data, starts[0])
    node = p.value()
    if data[p.i:] != b';\n':
        raise ValueError('Unexpected generated motion suffix')
    return node['value'], p


def remove_member(data, parser, path):
    parent = parser.nodes[path[:-1]]
    matches = [m for m in parent['members'] if m['key'] == path[-1]]
    if len(matches) != 1:
        raise ValueError('Expected exactly one metadata member')
    m = matches[0]
    if m['previousComma'] is not None:
        lo, hi = m['previousComma'], m['end']
    elif m['followingComma'] is not None:
        lo, hi = m['start'], m['followingComma']+1
    else:
        lo, hi = m['start'], m['end']
    return data[:lo]+data[hi:], {'removedByteStart': lo, 'removedByteEnd': hi,
                               'member': m, 'removedSha256': sha(data[lo:hi])}


def differences(a, b, path=(), out=None, limit=100):
    out = [] if out is None else out
    if len(out) >= limit:
        return out
    if type(a) is not type(b):
        out.append({'path': list(path), 'beforeType': type(a).__name__, 'afterType': type(b).__name__})
    elif isinstance(a, dict):
        if list(a) != list(b):
            out.append({'path': list(path), 'beforeKeys': list(a), 'afterKeys': list(b)})
        for key in a.keys() & b.keys():
            differences(a[key], b[key], path+(key,), out, limit)
    elif isinstance(a, list):
        if len(a) != len(b):
            out.append({'path': list(path), 'beforeLength': len(a), 'afterLength': len(b)})
        for i, (x, y) in enumerate(zip(a, b)):
            differences(x, y, path+(i,), out, limit)
    elif a != b:
        out.append({'path': list(path), 'before': a, 'after': b})
    return out


def glb_parts(data):
    if len(data) < 12:
        raise ValueError('Truncated GLB')
    magic, version, length = struct.unpack_from('<4sII', data)
    if magic != b'glTF' or version != 2 or length != len(data):
        raise ValueError('Invalid GLB header')
    parts, at = [], 12
    while at < len(data):
        if at+8 > len(data):
            raise ValueError('Truncated GLB chunk header')
        size, kind = struct.unpack_from('<II', data, at)
        at += 8
        if size % 4 or at+size > len(data):
            raise ValueError('Invalid GLB chunk length')
        parts.append((kind, data[at:at+size]))
        at += size
    if not parts or parts[0][0] != 0x4E4F534A or sum(kind == 0x4E4F534A for kind, _ in parts) != 1:
        raise ValueError('GLB requires exactly one first JSON chunk')
    return parts


def finite_number(v):
    return type(v) in (int, float) and math.isfinite(v)


def vector(v, n):
    return isinstance(v, list) and len(v) == n and all(finite_number(x) for x in v)


def uuid_text(value):
    if not isinstance(value, str):
        return False
    pieces = value.split('-')
    return list(map(len, pieces)) == [8, 4, 4, 4, 12] and all(c in '0123456789abcdef' for c in ''.join(pieces))


