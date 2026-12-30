extends RefCounted

# A short brass strike with independent decays for the bell modes.
static func tone(table_call:=false) -> AudioStreamWAV:
    var audio:=AudioStreamWAV.new()
    audio.format=AudioStreamWAV.FORMAT_16_BITS
    audio.mix_rate=44100
    var samples:=PackedByteArray()
    samples.resize(2*35280)
    for i in 35280:
        var t:=float(i)/audio.mix_rate
        if table_call:
            t*=1.42
        var body:=sin(TAU*1245.0*t)*exp(-7*t)+0.35*sin(TAU*2552.0*t)*exp(-13*t)
        var strike:=0.16*sin(TAU*3540.0*t)*exp(-48*t)
        samples.encode_s16(i*2,roundi(5900*(body+strike)*minf(1.0,t*720.0)))
    audio.data=samples
    return audio
