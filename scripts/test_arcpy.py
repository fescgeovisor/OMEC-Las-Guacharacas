import arcpy
import sys

print("Python:", sys.executable)
print("ArcPy Version:", arcpy.GetInstallInfo()['Version'])
print("ArcPy disponible y operativo.")
